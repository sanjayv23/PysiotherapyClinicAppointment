-- DATA ONLY: Use this after schema is created in Supabase

-- appointment_entity
COPY public.appointment_entity (appointment_id, concerns, additional_notes, status, payment, "appointmentDate", "createdAt", "updatedAt", "patientPatientId") FROM stdin;
3e2210c7-4022-46de-a9e6-2ca9407ceeea	others	sevior head problem 	submited	UNPAID	2025-12-02 00:00:00	2025-09-10 17:36:01.873061	2025-09-10 17:36:01.873061	2722dfb6-dc5c-4349-936c-a3213da1ca9f
...existing data rows...
\.

-- billing
COPY public.billing (subtotal, tax, total, "isPaid", "createdAt", "appointmentAppointmentId", "patientPatientId", id) FROM stdin;
2500.00	150.00	2650.00	f	2025-09-11 06:35:43.91926	3e2210c7-4022-46de-a9e6-2ca9407ceeea	2722dfb6-dc5c-4349-936c-a3213da1ca9f	91dcd4ab-e77a-407b-87bd-66bcf89b7967
...existing data rows...
\.

-- Repeat for other tables (billing_item, otps, patient_entity, sessions, slot, users)
-- You may need to paste data in smaller chunks if the SQL editor times out.
