import { Controller, Get, Header } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiProduces, ApiTags } from '@nestjs/swagger';
import { AppService } from './app.service.js';

@Controller()
@ApiTags('Home')
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get()
  @Header('Content-Type', 'text/html; charset=utf-8')
  @ApiOperation({ summary: 'View the Shani Finds API homepage' })
  @ApiProduces('text/html')
  @ApiOkResponse({ description: 'Branded Shani Finds API landing page.' })
  getHomePage(): string {
    return this.appService.getHomePage();
  }
}
