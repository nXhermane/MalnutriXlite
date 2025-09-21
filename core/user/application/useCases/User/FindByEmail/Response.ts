import { Either, ExceptionBase, Result } from "@shared";
import { UserDto } from "../../../dtos";

export type FindByEmailResponse = Either<
  ExceptionBase | unknown,
  Result<UserDto | null>
>;
