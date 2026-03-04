import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { RitualsService } from './rituals.service';
import { Warrior } from '../warrior/entities/warrior.entity';
import { HoardService } from '../hoard/hoard.service';
import { WarriorService } from '../warrior/warrior.service';
import { Rank } from '../common/enums/rank.enum';
import { WarriorState } from '../common/enums/state.enum';

describe('RitualsService', () => {
  let service: RitualsService;
  let warriorRepo: { findOne: jest.Mock; create: jest.Mock; save: jest.Mock };
  let hoardService: { getCombatTrainingCost: jest.Mock };
  let dataSource: { transaction: jest.Mock };

  const mockWarrior = (overrides: Partial<Warrior> = {}): Warrior =>
    ({
      id: 'w1',
      name: 'Rocket',
      rank: Rank.SCOUT,
      state: WarriorState.IDLE,
      strength: 10,
      agility: 10,
      morale: 5,
      perks: [],
      clan: 'Shadow Masks',
      version: 1,
      ...overrides,
    }) as Warrior;

  beforeEach(async () => {
    warriorRepo = {
      findOne: jest.fn(),
      create: jest.fn((x) => x),
      save: jest.fn((x) => Promise.resolve({ ...x, id: 'new-id' })),
    };
    hoardService = { getCombatTrainingCost: jest.fn().mockReturnValue(10) };
    dataSource = {
      transaction: jest.fn((cb) => {
        const manager = {
          getRepository: jest.fn(() => ({
            createQueryBuilder: jest.fn().mockReturnValue({
              setLock: jest.fn().mockReturnThis(),
              where: jest.fn().mockReturnThis(),
              getOne: jest.fn(),
            }),
            save: jest.fn((x) => Promise.resolve(x)),
          })),
        };
        return cb(manager);
      }),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        RitualsService,
        { provide: getRepositoryToken(Warrior), useValue: warriorRepo },
        { provide: HoardService, useValue: hoardService },
        { provide: WarriorService, useValue: { findOne: jest.fn() } },
        { provide: DataSource, useValue: dataSource },
      ],
    }).compile();

    service = module.get(RitualsService);
  });

  describe('promote', () => {
    it('rejects when warrior is not Idle', async () => {
      dataSource.transaction.mockImplementation(async (cb) => {
        const manager = {
          getRepository: jest.fn((Entity: any) => {
            if (Entity.name === 'Warrior') {
              return {
                createQueryBuilder: () => ({
                  setLock: () => ({ where: () => ({ getOne: () => mockWarrior({ state: WarriorState.TRAINING }) }) }),
                }),
                save: (x: any) => Promise.resolve(x),
              };
            }
            return { createQueryBuilder: () => ({ setLock: () => ({ where: () => ({ getOne: () => null }) }) }), save: jest.fn() };
          }),
        };
        return cb(manager);
      });

      await expect(service.promote('w1')).rejects.toThrow('Warrior must be Idle');
    });

    it('rejects when already Commander', async () => {
      dataSource.transaction.mockImplementation(async (cb) => {
        const manager = {
          getRepository: jest.fn((Entity: any) => {
            if (Entity.name === 'Warrior') {
              return {
                createQueryBuilder: () => ({
                  setLock: () => ({ where: () => ({ getOne: () => mockWarrior({ rank: Rank.COMMANDER }) }) }),
                }),
                save: (x: any) => Promise.resolve(x),
              };
            }
            return { createQueryBuilder: () => ({ setLock: () => ({ where: () => ({ getOne: () => null }) }) }), save: jest.fn() };
          }),
        };
        return cb(manager);
      });

      await expect(service.promote('w1')).rejects.toThrow('already at highest rank');
    });
  });

  describe('combatTraining', () => {
    it('rejects when warrior is not Idle', async () => {
      dataSource.transaction.mockImplementation(async (cb) => {
        const manager = {
          getRepository: jest.fn((Entity: any) => {
            if (Entity.name === 'Warrior') {
              return {
                createQueryBuilder: () => ({
                  setLock: () => ({ where: () => ({ getOne: () => mockWarrior({ state: WarriorState.RESTING }) }) }),
                }),
                save: (x: any) => Promise.resolve(x),
              };
            }
            return { createQueryBuilder: () => ({ setLock: () => ({ where: () => ({ getOne: () => null }) }) }), save: jest.fn() };
          }),
        };
        return cb(manager);
      });

      await expect(service.combatTraining('w1')).rejects.toThrow('Warrior must be Idle');
    });

    it('rejects when hoard has insufficient energy', async () => {
      dataSource.transaction.mockImplementation(async (cb) => {
        const manager = {
          getRepository: jest.fn((Entity: any) => {
            if (Entity.name === 'Warrior') {
              return {
                createQueryBuilder: () => ({
                  setLock: () => ({ where: () => ({ getOne: () => mockWarrior() }) }),
                }),
                save: (x: any) => Promise.resolve(x),
              };
            }
            if (Entity.name === 'Hoard') {
              return {
                createQueryBuilder: () => ({
                  setLock: () => ({ where: () => ({ getOne: () => ({ id: 'default', energy: 5, version: 1 }) }) }),
                }),
                save: jest.fn(),
              };
            }
            return { createQueryBuilder: () => ({ setLock: () => ({ where: () => ({ getOne: () => null }) }) }), save: jest.fn() };
          }),
        };
        return cb(manager);
      });

      await expect(service.combatTraining('w1')).rejects.toThrow('Insufficient energy');
    });
  });
});
