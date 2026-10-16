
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
export class CandidatesController {
  constructor(private candidatesService: CandidatesService) {}

  // GET ALL CANDIDATES WITH DETAILS
  @UseGuards(JwtAuthGuard)
  @Get('all-details')
  async getAllDetails() {
    return this.candidatesService.getAllDetails();
  }

  // GET ALL CANDIDATES
  @UseGuards(JwtAuthGuard)
  @Get()
  async getAll() {
    return this.candidatesService.getAll();
  }

  // GET ONE CANDIDATE BY ID
  @UseGuards(JwtAuthGuard)
  @Get(':id')
  async getOne(@Param('id') id: string) {
    return this.candidatesService.findById(+id);
  }

  // CREATE CANDIDATE
  @UseGuards(JwtAuthGuard)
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

  // UPDATE CANDIDATE
  @UseGuards(JwtAuthGuard)
  @Put(':id')
  async update(@Param('id') id: string, @Body() body: any) {
    return this.candidatesService.updateCandidate(+id, body);
  }

  // DELETE CANDIDATE
  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  async remove(@Param('id') id: string) {
    return this.candidatesService.deleteCandidate(+id);
  }
}
