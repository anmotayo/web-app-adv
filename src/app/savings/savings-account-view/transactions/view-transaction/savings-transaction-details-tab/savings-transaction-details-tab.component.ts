import { Component, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { SavingsService } from 'app/savings/savings.service';
import { STANDALONE_SHARED_IMPORTS } from 'app/standalone-shared.module';

/** Field name in the API response and the label shown for it. */
export const TRANSACTION_DETAIL_FIELDS: ReadonlyArray<[string, string]> = [
  [
    'externalReferenceNumber',
    'External Reference Number'
  ],
  [
    'sessionId',
    'Session Id'
  ],
  [
    'transactionType',
    'Transaction Type'
  ],
  [
    'transactionStatus',
    'Transaction Status'
  ],
  [
    'transferCategory',
    'Transfer Category'
  ],
  [
    'feeCharge',
    'Fee Charge'
  ],
  [
    'senderAccountName',
    'Sender Account Name'
  ],
  [
    'senderAccountNumber',
    'Sender Account Number'
  ],
  [
    'senderBankCode',
    'Sender Bank Code'
  ],
  [
    'senderBankName',
    'Sender Bank Name'
  ],
  [
    'recipientAccountName',
    'Recipient Account Name'
  ],
  [
    'recipientAccountNumber',
    'Recipient Account Number'
  ],
  [
    'recipientBankCode',
    'Recipient Bank Code'
  ],
  [
    'recipientBankName',
    'Recipient Bank Name'
  ],
  [
    'secondaryBeneficiaryAccountName',
    'Secondary Beneficiary Account Name'
  ],
  [
    'secondaryBeneficiaryAccountNumber',
    'Secondary Beneficiary Account Number'
  ],
  [
    'responseCode',
    'Response Code'
  ],
  [
    'responseMessage',
    'Response Message'
  ],
  [
    'channelCode',
    'Channel Code'
  ],
  [
    'partnerCode',
    'Partner Code'
  ],
  [
    'aggregatorId',
    'Aggregator Id'
  ],
  [
    'approvalReference',
    'Approval Reference'
  ]
];

/** Only https links are opened, so a stored value can't run script or point at a local file. */
export function safeDocumentUrl(value: unknown): string | null {
  if (typeof value !== 'string') {
    return null;
  }
  try {
    return new URL(value).protocol === 'https:' ? value : null;
  } catch {
    return null;
  }
}

@Component({
  selector: 'mifosx-savings-transaction-details-tab',
  templateUrl: './savings-transaction-details-tab.component.html',
  styleUrls: ['./savings-transaction-details-tab.component.scss'],
  imports: [...STANDALONE_SHARED_IMPORTS]
})
export class SavingsTransactionDetailsTabComponent {
  private savingsService = inject(SavingsService);
  private route = inject(ActivatedRoute);

  rows: { label: string; value: unknown }[] = [];
  documentUrl: string | null = null;
  documentPath: string | null = null;
  loaded = false;

  constructor() {
    const accountId = this.route.parent.parent.snapshot.params['savingAccountId'];
    const transactionId = this.route.parent.parent.snapshot.params['id'];
    this.savingsService.getSavingsTransactionDetails(accountId, transactionId).subscribe((details: any) => {
      this.rows = TRANSACTION_DETAIL_FIELDS.filter(([field]) => details?.[field] != null).map(
        ([
          field,
          label
        ]) => ({
          label,
          value: details[field]
        })
      );
      this.documentPath = details?.documentPath ?? null;
      this.documentUrl = safeDocumentUrl(this.documentPath);
      this.loaded = true;
    });
  }
}
