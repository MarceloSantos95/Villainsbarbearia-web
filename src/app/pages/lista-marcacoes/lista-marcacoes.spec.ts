import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ListaMarcacoes } from './lista-marcacoes';

describe('ListaMarcacoes', () => {
  let component: ListaMarcacoes;
  let fixture: ComponentFixture<ListaMarcacoes>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ListaMarcacoes],
    }).compileComponents();

    fixture = TestBed.createComponent(ListaMarcacoes);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
