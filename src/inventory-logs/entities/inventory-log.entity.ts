import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Product } from 'src/products/entities/product.entity';

export enum InventoryChangeType {
  RESERVE = 'RESERVE',
  PURCHASE = 'PURCHASE',
  RELEASE = 'RELEASE',
}

@Entity()
export class InventoryLog {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Product, (product) => product.inventoryLogs)
  product: Product;

  @Column({
    type: 'enum',
    enum: InventoryChangeType,
  })
  changeType: InventoryChangeType;

  @Column()
  quantity: number;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}