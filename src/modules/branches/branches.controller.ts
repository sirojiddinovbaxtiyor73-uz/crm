import { Body, Controller, Post } from '@nestjs/common';
import { BranchesService } from './branches.service';
import { CreateBranchDto } from './dto/create.dto';

@Controller('branches')
export class BranchesController {
    constructor(private readonly branchesServise: BranchesService){}

    // @Post()
    // async createBranch(@Body() payload:CreateBranchDto){
    //     return this.branchesServise.createBranch(payload)
    // }
}
