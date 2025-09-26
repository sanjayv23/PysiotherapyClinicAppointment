import {
	Controller,
	Post,
	Body,
	Res,
	Headers,
	Req,
	UnauthorizedException,
	BadRequestException,
	ConflictException,
	Get,
	UseGuards,
} from '@nestjs/common';
import type { Response, Request } from 'express';
import { twiml, validateRequest } from 'twilio';
import { UserService } from '../user/user.service';
import { ConfigService } from '@nestjs/config';
import { SmsService } from '../sms/sms.service';
import { PatientDetailsService } from '../patient-details/patient-details.service';
import { SlotService } from '../slot/slot.service';
import { CreatePatientInfoDto } from '../patient-details/dto/create-patient-info.dto';
import { WhatsappService } from './whatsapp.service';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
import { RolesGuard } from 'src/auth/guards/roles-base-authorization.guard';
import { Roles } from 'src/auth/decorators/roles.decorator';
import { Role } from 'src/user/enum/role.enum';

@Controller('whatsapp')
export class WhatsappController {
	constructor(
		private readonly userService: UserService,
		private readonly configService: ConfigService,
		private readonly SmsService: SmsService,
		private readonly patientDetailsService: PatientDetailsService,
		private readonly slotService: SlotService,
		private readonly whatsappService: WhatsappService,
	) {}

	@Post('/sms')
	async handleIncomingMessage(
		@Body() reqBody: any,
		@Res() res: Response,
		@Headers('x-twilio-signature') twilioSignature: string,
		@Req() req: Request,
	) {
		// 1. Load Auth Token and Webhook URL
		const authToken = this.configService.get<string>('TWILIO_AUTH_TOKEN');
		const requestUrl = this.configService.get<string>('TWILIO_WEBHOOK_URL');
		// Example: https://yourdomain.com/whatsapp/sms

		if (!authToken || !requestUrl || !twilioSignature) {
			throw new UnauthorizedException(
				'Missing Twilio auth token, URL, or signature',
			);
		}
		// 2. Validate Twilio Signature
		const isValid = validateRequest(
			authToken,
			twilioSignature,
			requestUrl,
			reqBody,
		);

		if (!isValid) {
			throw new UnauthorizedException('Invalid Twilio signature');
		}

		// 3. Build TwiML response
		const twimlResponse = new twiml.MessagingResponse();
		//console.log('reqBody',reqBody);
		if (!reqBody.From) {
			console.error("Webhook request is missing 'From' property.");
			twimlResponse.message('An error occurred. Please try again.');
			res.type('text/xml').send(twimlResponse.toString());
			return;
		}

		const phoneNumber = reqBody.From.replace('whatsapp:+91', '');

		try {
			const user = await this.userService.findByPhoneNumber(phoneNumber);
			if (user) {
				const incomingMsg = reqBody.Body.toLowerCase().replace(' ', '');

				console.log('Incoming message:', incomingMsg);

				if (incomingMsg.includes('hi')) {
					console.log('Sending welcome template');
					await this.SmsService.welcometemplate(phoneNumber);
				} else if (incomingMsg.includes('bookappointment')) {
					//console.log('Booking appointment for:', phoneNumber);
					await this.SmsService.concernTemplate(phoneNumber);
				} else if (incomingMsg.includes('cancelappointment')) {
					// Show user's appointments for cancellation
					const appointments =
						await this.patientDetailsService.getUserAppointments(user.id);
					console.log('appointments', appointments);
					if (appointments.length === 0) {
						twimlResponse.message('You have no active appointments to cancel.');
					} 
					else {
						let appointmentList = 'Your active appointments:\n\n';
						appointments.forEach((apt, index) => {
							appointmentList += `${index + 1}. ID: ${apt.appointment_id}\n`;
							appointmentList += `   Date: ${apt.appointmentDate.toDateString()}\n`;
							appointmentList += `   Time: ${apt.slot?.slot}\n`;
							appointmentList += `   Concern: ${apt.concerns}\n\n`;
						});
						appointmentList +=
							'Reply with "CANCEL [appointment_id]" to cancel a specific appointment.';
						twimlResponse.message(appointmentList);
					}
				} else if (
					incomingMsg.startsWith('cancel') ||
					incomingMsg.includes('CANCEL ')
				) {
					// Extract appointment ID from message
					const appointmentId = incomingMsg
						.replace(/^(cancel|CANCEL|Cancel)\s+/i, '')
						.trim();
					console.log('appointmentI jhjdjdh', appointmentId);
					if (!appointmentId) {
						twimlResponse.message(
							'Please provide the appointment ID. Example: CANCEL abc123-def456-ghi789',
						);
					} else {
						try {
							const cancelResult =
								await this.patientDetailsService.cancelAppointment(
									appointmentId,
									user.id,
								);
							console.log('cancelResult', cancelResult);
							if (cancelResult.success) {
								// Send SMS confirmation
								await this.SmsService.cancelAppointmentTemplate(phoneNumber, {
									appointmentId: cancelResult.appointmentId,
									patientName: cancelResult.patientName,
									appointmentDate: cancelResult.appointmentDate.toDateString(),
									slot: cancelResult.slot || 'N/A',
								});

								twimlResponse.message(
									`✅ ${cancelResult.message}\n\nAppointment has been cancelled successfully.`,
								);
							} else {
								twimlResponse.message(`❌ ${cancelResult.message}`);
							}
						} catch (error) {
							console.error('Error cancelling appointment:', error);
							twimlResponse.message(
								'❌ Failed to cancel appointment. Please check the appointment ID and try again.',
							);
						}
					}
				} else if (incomingMsg.includes('checkstatus')) {
					//await this.SmsService.bookappointmenttemplate(phoneNumber);
				} else if (
					incomingMsg.includes('neck') ||
					incomingMsg.includes('back') ||
					incomingMsg.includes('sportsinjury') ||
					incomingMsg.includes('shoulder') ||
					incomingMsg.includes('others')
				) {
					await this.userService.updateConversationState(phoneNumber, {
						currentConcern: incomingMsg,
					});

					const availableDates =
						await this.patientDetailsService.getAvailableDatesForNextDays(7);
					console.log('availableDates', availableDates);
					if (availableDates.length >= 3) {
						// If we have 3 or more dates, use the template with quick reply buttons
						await this.SmsService.appointmentdatetemplate(
							phoneNumber,
							availableDates,
						);
					} else if (availableDates.length > 0) {
						// If we have 1 or 2 dates, send a plain text message
						let message =
							'Great! When would you like to book your appointment? Please reply with one of the available dates below (YYYY-MM-DD):\n\n';
						message += availableDates.join('\n');
						twimlResponse.message(message);
					} else {
						// If no dates are available
						twimlResponse.message(
							'Sorry, no appointments are available in the next 7 days. Please try again later.',
						);
					}
				} else if (incomingMsg.match(/\d{4}-\d{2}-\d{2}/)) {
					const dateStr = incomingMsg;
					await this.userService.updateConversationState(phoneNumber, {
						currentAppointmentDate: dateStr,
					});

					// Fetch available slots for that day and send options
					const availableSlots =
						await this.slotService.findAvailableByDate(dateStr);
					if (availableSlots.length === 0) {
						twimlResponse.message(
							'No slots available for that date. Please choose another date.',
						);
					} else {
						const slotList = availableSlots
							.map((s) => `- ${s.slot}`)
							.join('\n');
						const msg = `Available slots on ${dateStr}:\n\n${slotList}\n\nPlease reply with your preferred time exactly as shown (e.g., 10:00 AM).`;
						twimlResponse.message(msg);
					}
				}
				// Use the parser to check if the message contains a valid slot
				else if (this.parseAppointmentSlot(incomingMsg)) {
					console.log('incomingMsg appointment slot', incomingMsg);
					await this.userService.updateConversationState(phoneNumber, {
						currentSlot: incomingMsg,
					});

					// Fetch full state
					const state =
						await this.userService.getConversationState(phoneNumber);
					console.log('Attempting to book appointment:', phoneNumber, state);
					//console.log('user id',user.id);
					const appointmentResult = await this.createAppointmentWithRetry(
						phoneNumber,
						state.currentConcern!,
						state.currentAppointmentDate!,
						state.currentSlot!,
						user.id,
					);
					console.log('appointmentResult', appointmentResult);
					if (appointmentResult.success) {
						twimlResponse.message(
							`✅ ${appointmentResult.message}\n\nAppointment ID (tap and hold to copy):\n\n\u0060\u0060\u0060\n${appointmentResult.appointmentId}\n\u0060\u0060\u0060\n\nThank you for booking with us!`,
						);
						await this.userService.clearConversationState(phoneNumber);
					} else {
						twimlResponse.message(
							`❌ ${appointmentResult.message}\n\nPlease try booking again with a different slot.`,
						);
					}
				} else {
					twimlResponse.message(
						"I didn’t understand. Reply 'Hi' to see options.",
					);
					// Record unhandled message for follow-up
					await this.whatsappService.recordUnhandledMessage({
						userId: user.id,
						appointmentId: null,
						phoneNumber,
						message:
							(typeof reqBody.Body === 'string' ? reqBody.Body : '').trim() ||
							'(empty)',
					});
				}
			} else {
				twimlResponse.message(
					"Looks like you're not registered yet. Please sign up here: https://your-website.com/register",
				);
				// Store unknown user message too
				await this.whatsappService.recordUnhandledMessage({
					userId: null,
					appointmentId: null,
					phoneNumber,
					message:
						(typeof reqBody.Body === 'string' ? reqBody.Body : '').trim() ||
						'(empty)',
				});
			}
		} catch (err) {
			console.error('DB Error:', err);
			twimlResponse.message('Something went wrong. Please try again later.');
		}

		res.type('text/xml').send(twimlResponse.toString());
	}

	@Get('unhandled')
	@UseGuards(JwtAuthGuard, RolesGuard)
	@Roles(Role.ADMIN, Role.SUPERADMIN)
	async listUnhandled() {
		return this.whatsappService.listUnhandledMessages();
	}

	/**
	 * Create appointment with concurrency handling
	 * This method handles the appointment creation process with proper concurrency control
	 * to prevent double booking of the same slot
	 */
	private async createAppointment(
		phoneNumber: string,
		concern: string,
		appointmentDate: string,
		slot: string,
		userId: string,
	): Promise<{ success: boolean; message: string; appointmentId?: string }> {
		try {
			// Parse the appointment date from the incoming message
			const parsedDate = this.parseAppointmentDate(appointmentDate);
			if (!parsedDate) {
				return {
					success: false,
					message:
						'Invalid appointment date format. Please use YYYY-MM-DD format.',
				};
			}

			// Parse the slot from the incoming message
			const parsedSlot = this.parseAppointmentSlot(slot);
			if (!parsedSlot) {
				return {
					success: false,
					message:
						'Invalid appointment slot. Please select from available slots.',
				};
			}

			// Additional concurrency check - verify slot availability before attempting to book
			const isSlotAvailable = await this.checkSlotAvailability(
				parsedDate,
				parsedSlot,
			);
			if (!isSlotAvailable) {
				return {
					success: false,
					message:
						'Sorry, this time slot is no longer available. Please choose another slot.',
				};
			}

			// Create the patient info DTO
			const patientInfo: CreatePatientInfoDto = {
				name: `User_${phoneNumber}`, // You might want to get actual name from user data
				phone_number: parseInt(phoneNumber),
				email: undefined, // Optional field
				concerns: concern,
				additional_notes: `Appointment booked via WhatsApp for ${concern}`,
				appointmentDate: parsedDate,
				appointmentSlot: parsedSlot,
			};

			// Create appointment with concurrency handling
			// The createPatientDetails method already handles concurrency through database transactions
			// and includes row-level locking to prevent race conditions
			const appointment = await this.patientDetailsService.createPatientDetails(
				patientInfo,
				userId,
			);

			return {
				success: true,
				message: `Appointment successfully booked for ${parsedDate} at ${parsedSlot}`,
				appointmentId: appointment.appointment_id,
			};
		} catch (error) {
			console.error(
				'Error creating appointment:',
				error?.message || error,
				error?.stack,
			);

			// Handle specific error types with more detailed messages
			if (error.message?.includes('already booked')) {
				return {
					success: false,
					message:
						'Sorry, this time slot was just booked by another user. Please choose another slot.',
				};
			}

			if (error.message?.includes('does not exist')) {
				return {
					success: false,
					message:
						'The requested appointment slot is not available. Please choose from available slots.',
				};
			}

			// Handle database constraint violations (race conditions)
			if (error.code === '23505' || error.message?.includes('duplicate key')) {
				return {
					success: false,
					message:
						'This slot was just booked by another user. Please try a different time slot.',
				};
			}

			// Generic error message
			return {
				success: false,
				message: 'Failed to book appointment. Please try again later.',
			};
		}
	}

	/**
	 * Create appointment with retry logic for better concurrency handling
	 * This method implements exponential backoff retry for handling race conditions
	 */
	private async createAppointmentWithRetry(
		phoneNumber: string,
		concern: string,
		appointmentDate: string,
		slot: string,
		userId: string,
		maxRetries: number = 3,
	): Promise<{ success: boolean; message: string; appointmentId?: string }> {
		let lastError: any;

		for (let attempt = 1; attempt <= maxRetries; attempt++) {
			try {
				const result = await this.createAppointment(
					phoneNumber,
					concern,
					appointmentDate,
					slot,
					userId,
				);

				// If successful, return immediately
				if (result.success) {
					return result;
				}

				// If it's a slot conflict, don't retry
				if (
					result.message.includes('already booked') ||
					result.message.includes('no longer available') ||
					result.message.includes('just booked by another user')
				) {
					return result;
				}

				// For other errors, store the error and continue to retry
				lastError = new Error(result.message);
			} catch (error) {
				lastError = error;
				console.error(`Appointment creation attempt ${attempt} failed:`, error);
			}

			// If this isn't the last attempt, wait before retrying
			if (attempt < maxRetries) {
				const delay = Math.pow(2, attempt - 1) * 100; // Exponential backoff: 100ms, 200ms, 400ms
				await new Promise((resolve) => setTimeout(resolve, delay));
			}
		}

		// If all retries failed, return the last error
		return {
			success: false,
			message:
				lastError?.message ||
				'Failed to book appointment after multiple attempts. Please try again later.',
		};
	}

	/**
	 * Check if a slot is available before attempting to book
	 * This provides an additional layer of concurrency control
	 */
	private async checkSlotAvailability(
		appointmentDate: string,
		slot: string,
	): Promise<boolean> {
		try {
			// Get bookings for the specific date to check availability
			const bookings =
				await this.patientDetailsService.getBookingByDate(appointmentDate);

			// Check if the specific slot is already booked
			const isSlotBooked = bookings.some(
				(booking) =>
					booking.slot?.slot === slot &&
					(booking.status === 'booked' ||
						booking.status === 'approved' ||
						booking.status === 'completed'),
			);

			return !isSlotBooked;
		} catch (error) {
			console.error('Error checking slot availability:', error);
			// If we can't check availability, allow the booking attempt
			// The database transaction will handle the final concurrency control
			return true;
		}
	}

	/**
	 * Parse appointment date from WhatsApp message
	 * Handles various date formats that might come from WhatsApp messages
	 */
	private parseAppointmentDate(dateString: string): string | null {
		// Remove any extra text and extract date
		const dateMatch = dateString.match(/(\d{4}-\d{2}-\d{2})/);
		if (dateMatch) {
			const date = new Date(dateMatch[1]);
			if (!isNaN(date.getTime())) {
				return dateMatch[1]; // Return in YYYY-MM-DD format
			}
		}
		return null;
	}

	/**
	 * Parse appointment slot from WhatsApp message
	 * Handles various slot formats that might come from WhatsApp messages
	 */
	private parseAppointmentSlot(slotString: string): string | null {
		// Normalize: lowercase, trim, replace multiple spaces, unify separators
		let normalized = slotString.toLowerCase().trim();
		normalized = normalized.replace(/\.+/g, ':'); // 10.00 -> 10:00
		normalized = normalized.replace(/\s+/g, ' '); // collapse spaces
		normalized = normalized.replace(/\s*(am|pm)\s*$/, ' $1'); // ensure single space before am/pm

		// Common quick mappings
		const quickMap: { [key: string]: string } = {
			'9:00 am': '9:00 AM',
			'10:00 am': '10:00 AM',
			'11:00 am': '11:00 AM',
			'12:00 pm': '12:00 PM',
		};
		if (quickMap[normalized]) return quickMap[normalized];

		// Regex: hour[:minute]? [am|pm]?
		const match = normalized.match(/^(\d{1,2})(?::(\d{2}))?\s*(am|pm)?$/);
		if (!match) return null;

		let hour = parseInt(match[1], 10);
		let minute = match[2] ? parseInt(match[2], 10) : 0;
		let meridiem = (match[3] || '').toUpperCase() as 'AM' | 'PM' | '';

		if (hour < 1 || hour > 12) return null;
		if (minute < 0 || minute > 59) return null;

		// Default to AM if not provided (so inputs like "10:00" work)
		if (!meridiem) {
			meridiem = 'AM';
		}

		const minuteStr = minute.toString().padStart(2, '0');
		return `${hour}:${minuteStr} ${meridiem}`;
	}
}
