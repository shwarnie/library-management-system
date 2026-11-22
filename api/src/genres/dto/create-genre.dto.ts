import { IsNotEmpty, IsString, Matches } from 'class-validator';

export class CreateGenreDto {
  @IsString()
  @IsNotEmpty()
  name!: string;

  @IsString()
  @IsNotEmpty()
  @Matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, {
    message: 'slug must be a kebab-case string (e.g., sci-fi or computer-science)',
  })
  slug!: string;
}