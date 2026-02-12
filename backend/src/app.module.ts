import { Module } from '@nestjs/common';
import { PrismaModule } from './prisma/prisma.module';
import { EventosModule } from './eventos/eventos.module';
import { MateriaisModule } from './materiais/materiais.module';

@Module({
  imports: [PrismaModule, EventosModule, MateriaisModule],
})
export class AppModule {}
    