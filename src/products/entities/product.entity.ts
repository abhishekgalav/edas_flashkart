import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    ManyToOne,
    OneToMany,
    UpdateDateColumn,
    CreateDateColumn,
} from 'typeorm';
import { FlashSaleEvent } from 'src/flash-sale-events/entities/flash-sale-event.entity';
import { CartItem } from 'src/cart-items/entities/cart-item.entity';
import { InventoryLog } from 'src/inventory-logs/entities/inventory-log.entity';

@Entity()
export class Product {
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    name: string;

    @Column('decimal')
    price: number;

    @Column('decimal', { nullable: true })
    original_price: number;

    @Column()
    totalStock: number;

    @Column({nullable: true})
    image: string;

    @ManyToOne(() => FlashSaleEvent, (event) => event.products)
    flashSaleEvent: FlashSaleEvent;

    @OneToMany(() => CartItem, (item) => item.product)
    cartItems: CartItem[];

    @OneToMany(() => InventoryLog, (log) => log.product)
    inventoryLogs: InventoryLog[];

    @CreateDateColumn()
    created_at: Date;

    @UpdateDateColumn()
    updated_at: Date;
}