import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsNotEmpty, IsString } from 'class-validator';
import { MediaType } from "@review-hub/prisma"

export class PostDto {
  @IsNotEmpty()
  @ApiProperty()
  title!: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty()
  content!: string;

  @IsNotEmpty()
  @ApiProperty()
  mediaId!: number;

  @IsEnum(MediaType)
  @IsNotEmpty()
  @ApiProperty()
  mediaType!: MediaType
}
