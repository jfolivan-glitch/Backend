
import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  UseGuards,
} from '@nestjs/common';

import { CandidatesService } from './candidates.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('candidates')
@UseGuards(JwtAuthGuard)
export class CandidatesController {
  constructor(private candidatesService: CandidatesService) {}

  @Get('all-details')
  async getAllDetails() {
    return this.candidatesService.getAllDetails();
  }

  @Get()
  async getAll() {
    return this.candidatesService.getAll();
  }

  @Get(':id')
  async getOne(@Param('id') id: string) {
    return this.candidatesService.findById(+id);
  }

  @Post()
  async create(
    @Body()
    body: {
      name: string;
      position: string;
      party: string;
      description?: string;
    },
  ) {
    return this.candidatesService.createCandidate(
      body.name,
      body.position,
      body.party,
      body.description,
    );
  }

  @Put(':id')
  async update(@Param('id') id: string, @Body() body: any) {
    return this.candidatesService.updateCandidate(+id, body);
  }

  @Delete(':id')
  async remove(@Param('id') id: string) {
    return this.candidatesService.deleteCandidate(+id);
  }
}
