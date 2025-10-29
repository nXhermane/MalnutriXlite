import {
  AggregateID,
  AggregateRoot,
  Entity,
  EntityPropsBaseType,
  Result,
  formatError,
  handleError,
  ArgumentOutOfRangeException,
  DuplicateValueError,
} from '@shared';
import { Specialty } from '../value-objects';

export interface IUserProfile extends EntityPropsBaseType {
  specialty: Specialty;
  institution?: string;
  licenseNumber?: string;
  certifications: string[];
  bio?: string;
  yearsOfExperience?: number;
}

export interface CreateUserProfileProps {
  specialty: string;
  institution?: string;
  licenseNumber?: string;
  certifications?: string[];
  bio?: string;
  yearsOfExperience?: number;
}

export class UserProfile extends Entity<IUserProfile> {
  getSpecialty(): string {
    return this.props.specialty.toString();
  }

  getInstitution(): string | undefined {
    return this.props.institution;
  }

  getLicenseNumber(): string | undefined {
    return this.props.licenseNumber;
  }

  getCertifications(): string[] {
    return [...this.props.certifications];
  }

  getBio(): string | undefined {
    return this.props.bio;
  }

  getYearsOfExperience(): number | undefined {
    return this.props.yearsOfExperience;
  }

  updateSpecialty(specialty: Specialty): void {
    this.props.specialty = specialty;
    this.validate();
  }

  updateInstitution(institution: string): void {
    this.props.institution = institution?.trim() || undefined;
    this.validate();
  }

  updateLicenseNumber(licenseNumber: string): void {
    this.props.licenseNumber = licenseNumber?.trim() || undefined;
    this.validate();
  }

  addCertification(certification: string): void {
    const trimmed = certification.trim();
    if (trimmed && !this.props.certifications.includes(trimmed)) {
      this.props.certifications.push(trimmed);
      this.validate();
    }
  }

  removeCertification(certification: string): void {
    const trimmed = certification.trim();
    const index = this.props.certifications.indexOf(trimmed);
    if (index > -1) {
      this.props.certifications.splice(index, 1);
      this.validate();
    }
  }

  updateBio(bio: string): void {
    this.props.bio = bio?.trim() || undefined;
    this.validate();
  }

  updateYearsOfExperience(years: number): void {
    if (years < 0 || years > 100) {
      throw new ArgumentOutOfRangeException(
        "Les années d'expérience doivent être entre 0 et 100"
      );
    }
    this.props.yearsOfExperience = years;
    this.validate();
  }

  public validate(): void {
    this._isValid = false;

    // Validation du nombre maximum de certifications
    if (this.props.certifications.length > 10) {
      throw new ArgumentOutOfRangeException(
        'Maximum 10 certifications autorisées'
      );
    }

    // Validation des doublons dans les certifications
    if (
      new Set(this.props.certifications).size !==
      this.props.certifications.length
    ) {
      throw new DuplicateValueError('Certifications cannot contain duplicates');
    }

    // Validation des certifications
    if (this.props.certifications.some(cert => cert.length > 100)) {
      throw new ArgumentOutOfRangeException(
        'Chaque certification ne peut pas dépasser 100 caractères'
      );
    }

    // Validation du bio
    if (this.props.bio && this.props.bio.length > 500) {
      throw new ArgumentOutOfRangeException(
        'La bio ne peut pas dépasser 500 caractères'
      );
    }

    // Validation de l'institution
    if (this.props.institution && this.props.institution.length > 100) {
      throw new ArgumentOutOfRangeException(
        "Le nom de l'institution ne peut pas dépasser 100 caractères"
      );
    }

    // Validation du numéro de license
    if (this.props.licenseNumber && this.props.licenseNumber.length > 50) {
      throw new ArgumentOutOfRangeException(
        'Le numéro de license ne peut pas dépasser 50 caractères'
      );
    }

    this._isValid = true;
  }

  static create(
    createProps: CreateUserProfileProps,
    id: string
  ): Result<UserProfile> {
    try {
      const specialtyRes = Specialty.create(createProps.specialty);
      if (specialtyRes.isFailure)
        return Result.fail(formatError(specialtyRes, UserProfile.name));

      const profile = new UserProfile({
        id,
        props: {
          specialty: specialtyRes.val,
          institution: createProps.institution?.trim() || undefined,
          licenseNumber: createProps.licenseNumber?.trim() || undefined,
          certifications: createProps.certifications || [],
          bio: createProps.bio?.trim() || undefined,
          yearsOfExperience: createProps.yearsOfExperience,
        },
      });

      return Result.ok(profile);
    } catch (e: unknown) {
      return handleError(e);
    }
  }

  static createEmpty(id: AggregateID): UserProfile {
    return new UserProfile({
      id,
      props: {
        specialty: Specialty.createFromType('Autre'),
        certifications: [],
      },
    });
  }
}
