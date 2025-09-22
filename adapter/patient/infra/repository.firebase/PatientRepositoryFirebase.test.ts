// Test basique pour vérifier l'implémentation PatientRepositoryFirebase
import { PatientRepositoryFirebase } from './PatientRepositoryFirebase';
import { PatientInfraMapper } from '../mappers';

describe('PatientRepositoryFirebase', () => {
  let repository: PatientRepositoryFirebase;
  let mapper: PatientInfraMapper;

  beforeEach(() => {
    mapper = new PatientInfraMapper();
    repository = new PatientRepositoryFirebase(mapper);
  });

  it('should be defined', () => {
    expect(repository).toBeDefined();
  });

  it('should have required methods', () => {
    expect(repository.getAll).toBeDefined();
    expect(repository.getById).toBeDefined();
    expect(repository.save).toBeDefined();
    expect(repository.delete).toBeDefined();
    expect(repository.remove).toBeDefined();
    expect(repository.exist).toBeDefined();
  });
});
