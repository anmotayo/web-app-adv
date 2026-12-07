/** Angular Imports */
import { Component, OnInit, inject } from '@angular/core';
import {
  UntypedFormGroup,
  UntypedFormBuilder,
  Validators,
  UntypedFormControl,
  ReactiveFormsModule
} from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

/** Custom Services */
import { RecurringDepositsService } from '../../recurring-deposits.service';
import { SettingsService } from 'app/settings/settings.service';
import { Dates } from 'app/core/utils/dates';
import { CdkTextareaAutosize } from '@angular/cdk/text-field';
import { STANDALONE_SHARED_IMPORTS } from 'app/standalone-shared.module';

/**
 * Premature Close Recurring Deposits Account Component
 */

@Component({
  selector: 'mifosx-premature-close-recurring-deposit-account',
  templateUrl: './premature-close-recurring-deposit-account.component.html',
  styleUrls: ['./premature-close-recurring-deposit-account.component.scss'],
  imports: [
    ...STANDALONE_SHARED_IMPORTS,
    CdkTextareaAutosize
  ]
})
export class PrematureCloseRecurringDepositAccountComponent implements OnInit {
  private formBuilder = inject(UntypedFormBuilder);
  private recurringDepositsService = inject(RecurringDepositsService);
  private dateUtils = inject(Dates);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private settingsService = inject(SettingsService);

  /** Minimum date allowed. */
  minDate = new Date(2000, 0, 1);
  /** Maximum date allowed. */
  maxDate = new Date();
  /** premature close Recurring Deposits Account form. */
  prematureCloseRecurringDepositsAccountForm: UntypedFormGroup;
  /** Recurring Deposits Account Id */
  accountId: any;
  /** Savings accounts available for transfer */
  savingsAccountsData: any;
  /** On account closure options */
  onAccountClosureOptions: any;
  /** Form submission flag */
  isSubmitted = false;

  /**
   * @param {FormBuilder} formBuilder Form Builder
   * @param {RecurringDepositsService} recurringDepositsService Recurring Deposits Service
   * @param {Dates} dateUtils Date Utils
   * @param {ActivatedRoute} route Activated Route
   * @param {Router} router Router
   * @param {SettingsService} settingsService Settings Service
   */
  constructor() {
    this.accountId = this.route.parent.snapshot.params['recurringDepositAccountId'];
  }

  /**
   * Creates the premature close recurring deposits form.
   */
  ngOnInit() {
    this.maxDate = this.settingsService.businessDate;
    this.createprematureCloseRecurringDepositsAccountForm();
    this.buildDependencies();
  }

  /**
   * Creates the premature close recurring deposits account form.
   */
  createprematureCloseRecurringDepositsAccountForm() {
    this.prematureCloseRecurringDepositsAccountForm = this.formBuilder.group({
      closedOnDate: [
        '',
        Validators.required
      ]
    });
  }

  /**
   * Recalculates premature amount whenever closed on date changes.
   */
  buildDependencies() {
    this.prematureCloseRecurringDepositsAccountForm.get('closedOnDate').valueChanges.subscribe((value: Date) => {
      if (!this.isSubmitted && value instanceof Date) {
        this.calculatePrematureAmount(value);
      }
    });
  }

  /**
   * Calculates premature amount and loads account closure options.
   * @param {Date} date Premature close date
   */
  calculatePrematureAmount(date: Date) {
    const form = this.prematureCloseRecurringDepositsAccountForm;
    const data = {
      closedOnDate: this.dateUtils.formatDate(date, this.settingsService.dateFormat),
      dateFormat: this.settingsService.dateFormat,
      locale: this.settingsService.language.code
    };
    this.recurringDepositsService
      .executeRecurringDepositsAccountCommand(this.accountId, 'calculatePrematureAmount', data)
      .subscribe((response: any) => {
        this.savingsAccountsData = response.savingsAccounts;
        this.onAccountClosureOptions = response.onAccountClosureOptions;
        if (!form.contains('onAccountClosureId')) {
          form.addControl('maturityAmount', new UntypedFormControl({ value: '', disabled: true }));
          form.addControl('onAccountClosureId', new UntypedFormControl('', Validators.required));
          form.addControl('note', new UntypedFormControl(''));
          this.addTransferDetails();
        }
        form.get('maturityAmount').patchValue(response.maturityAmount);
      });
  }

  /**
   * Adds/removes transfer fields depending on the selected closure option.
   */
  addTransferDetails() {
    const form = this.prematureCloseRecurringDepositsAccountForm;
    form.get('onAccountClosureId').valueChanges.subscribe((id: any) => {
      if (id === 200) {
        form.addControl('toSavingsAccountId', new UntypedFormControl('', Validators.required));
        form.addControl('transferDescription', new UntypedFormControl(''));
      } else {
        form.removeControl('toSavingsAccountId');
        form.removeControl('transferDescription');
      }
    });
  }

  /**
   * Submits the form and premature closes the recurring deposit account,
   * if successful redirects to the recurring deposit account.
   */
  submit() {
    const prematureCloseRecurringDepositsAccountFormData = this.prematureCloseRecurringDepositsAccountForm.value;
    this.isSubmitted = true;
    const locale = this.settingsService.language.code;
    const dateFormat = this.settingsService.dateFormat;
    const prevClosedOnDate: Date = this.prematureCloseRecurringDepositsAccountForm.value.closedOnDate;
    if (prematureCloseRecurringDepositsAccountFormData.closedOnDate instanceof Date) {
      prematureCloseRecurringDepositsAccountFormData.closedOnDate = this.dateUtils.formatDate(
        prevClosedOnDate,
        dateFormat
      );
    }
    const data = {
      ...prematureCloseRecurringDepositsAccountFormData,
      dateFormat,
      locale
    };
    this.recurringDepositsService
      .executeRecurringDepositsAccountCommand(this.accountId, 'prematureClose', data)
      .subscribe(() => {
        this.router.navigate(['../../'], { relativeTo: this.route });
      });
  }
}
