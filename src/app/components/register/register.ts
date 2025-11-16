import { Component, inject } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { RegisterStore } from './register.store';
import { MatFormField, MatInputModule } from '@angular/material/input';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'kk-register',
  imports: [CommonModule, MatFormField, MatInputModule, ReactiveFormsModule],
  templateUrl: './register.html',
  styleUrl: './register.css',
  host: {
    class: 'min-h-screen grid place-content-center',
  },
  providers: [RegisterStore],
})
export class Register {
  form: FormGroup;
  store = inject(RegisterStore);
  private fb = inject(FormBuilder);

  constructor() {
    this.form = this.fb.group({
      firstName: ['', [Validators.required]],
      lastName: ['', [Validators.required]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
    });
  }

  onRegister() {
    if (this.form.invalid) {
      return;
    }

    const { firstName, lastName, email, password } = this.form.value;
    this.store.register(firstName, lastName, email, password);
  }

  getErrorMessage(field: string): string {
    const control = this.form.get(field);
    if (control?.hasError('required')) {
      return `${field.charAt(0).toUpperCase() + field.slice(1)} is required`;
    }
    if (control?.hasError('email')) {
      return 'Please enter a valid email';
    }
    if (control?.hasError('minlength')) {
      return 'Password must be at least 6 characters';
    }
    return '';
  }
}
