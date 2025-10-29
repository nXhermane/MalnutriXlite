import { handleError, left, Result, right, UseCase } from '@shared';
import { GetUserProfileRequest } from './Request';
import { GetUserProfileResponse } from './Response';
import { IUserRepository } from '../../../../domain';

export class GetUserProfileUseCase
  implements UseCase<GetUserProfileRequest, GetUserProfileResponse>
{
  constructor(private readonly userRepository: IUserRepository) {}

  async execute(
    request: GetUserProfileRequest
  ): Promise<GetUserProfileResponse> {
    try {
      const user = await this.userRepository.getById(request.userId);
      const profile = user.getProfile();

      if (!profile) {
        return right(Result.ok(null));
      }

      const profileDto = {
        id: profile.id,
        specialty: profile.getSpecialty(),
        institution: profile.getInstitution(),
        licenseNumber: profile.getLicenseNumber(),
        certifications: profile.getCertifications(),
        bio: profile.getBio(),
        yearsOfExperience: profile.getYearsOfExperience(),
        createdAt: profile.createdAt,
        updatedAt: profile.updatedAt,
      };

      return right(Result.ok(profileDto));
    } catch (e: unknown) {
      return left(handleError(e));
    }
  }
}
