import { Either, ExceptionBase, Result } from "@shared";
import { UserDto } from "../../../dtos";

export type AuthenticateUserResponse = Either<
  ExceptionBase | unknown,
  Result<UserDto>
>;
