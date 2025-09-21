import { Either, ExceptionBase, Result } from "@shared";
import { UserDto } from "../../../dtos";

export type GetUserResponse = Either<
  ExceptionBase | unknown,
  Result<UserDto>
>;
