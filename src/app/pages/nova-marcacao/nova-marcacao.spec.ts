import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NovaMarcacao } from './nova-marcacao';

describe('NovaMarcacao', () => {
  let component: NovaMarcacao;
  let fixture: ComponentFixture<NovaMarcacao>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NovaMarcacao],
    }).compileComponents();

    fixture = TestBed.createComponent(NovaMarcacao);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
