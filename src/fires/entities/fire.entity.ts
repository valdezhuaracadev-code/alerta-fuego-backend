import { Entity, Column, PrimaryGeneratedColumn, PrimaryColumn, CreateDateColumn, UpdateDateColumn, Index } from 'typeorm';

@Entity("fire")
export class FireEntity {
    @PrimaryColumn('uuid')
    id: string;

    @Column()
    type: string; // forestal, urbano, etc

    @Column()
    size: string; // pequeño, grande

    @Column({ nullable: true })
    details: string;

    @Column()
    imageUrl: string;

    @Column()
    status: string; // pending, sent, active, resolved

    @CreateDateColumn({ type: 'timestamp' })
    createdAt: Date;


    @Index({ spatial: true })  // Índice espacial para mejor rendimiento
    @Column({
        type: 'geography',
        spatialFeatureType: 'Point',
        srid: 4326,  // WGS 84 (estándar GPS)
        transformer: {
            to: (value: string) => value,
            from: (value: any) => value,
        }
    })
    geometry: string;
}