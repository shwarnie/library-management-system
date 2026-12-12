import { Body, Controller, Post, Req, UseGuards } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { CreateContactMessageDto } from './contact.dto.js';
import { ContactService } from './contact.service.js';

@Controller('contact')
@ApiTags('Contact')
export class ContactController {
  constructor(private readonly contactService: ContactService) {}

  @Post()
  @Throttle({ default: { ttl: 60_000, limit: 5 } })
  @ApiOperation({ summary: 'Submit a contact message' })
  create(@Body() data: CreateContactMessageDto, @Req() request: { ip?: string }) {
    return this.contactService.create(data);
  }
}
