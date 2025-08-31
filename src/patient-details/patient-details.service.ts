import { Injectable, NotFoundException } from '@nestjs/common';
import type { CreatePatientInfoDto } from './dto/create-patient-info.dto';
import { handleUpload } from 'src/config/cloudinary.config';
import { InjectRepository } from '@nestjs/typeorm';
import { PatientEntity } from 'src/entities/patient-data.entity';
import type { Repository } from 'typeorm';

@Injectable()
export class PatientDetailsService {
  constructor(
    @InjectRepository(PatientEntity)
    private patientRepo: Repository<PatientEntity>,
  ) {
    console.log('✅ Patient Repo injected:', !!this.patientRepo);
  }

  // findOne(id: number) {
  //   const checkPatient = this.patientRepo.find((patient) => patient.id === id);
  //   if (!checkPatient) throw new NotFoundException('patient not found');
  //   return checkPatient;
  // }

  async createPatientDetails(data: CreatePatientInfoDto): Promise<PatientEntity> {
    var user = "new_user"
    if(data.concerns === "others"){
      user = "new_user"
    }else{
     user = "existing_user"
    }
    console.log(user)
    const newData={
      ...data,user
    }
    const patient = this.patientRepo.create(newData); // prepare entity
    return await this.patientRepo.save(patient);   // save to DB
  }
}
