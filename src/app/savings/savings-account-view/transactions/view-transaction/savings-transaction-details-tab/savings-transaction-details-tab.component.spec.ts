import { safeDocumentUrl, TRANSACTION_DETAIL_FIELDS } from './savings-transaction-details-tab.component';

describe('SavingsTransactionDetailsTabComponent', () => {
  it('links only https document URLs', () => {
    expect(safeDocumentUrl('https://teststorage.blob.core.windows.net/c/a.pdf')).toBe(
      'https://teststorage.blob.core.windows.net/c/a.pdf'
    );
    expect(safeDocumentUrl('http://teststorage.blob.core.windows.net/c/a.pdf')).toBeNull();
    expect(safeDocumentUrl('javascript:alert(1)')).toBeNull();
    expect(safeDocumentUrl('JaVaScRiPt:alert(1)')).toBeNull();
    expect(safeDocumentUrl('data:text/html,<script>alert(1)</script>')).toBeNull();
    expect(safeDocumentUrl('file:///etc/passwd')).toBeNull();
    expect(safeDocumentUrl('<script>alert(1)</script>')).toBeNull();
    expect(safeDocumentUrl('/relative/a.pdf')).toBeNull();
    expect(safeDocumentUrl(null)).toBeNull();
    expect(safeDocumentUrl(42)).toBeNull();
  });

  it('shows every saved field except the document, which has its own row', () => {
    const fields = TRANSACTION_DETAIL_FIELDS.map(([field]) => field);
    expect(fields).toContain('transferCategory');
    expect(fields).toContain('approvalReference');
    expect(fields).not.toContain('documentPath');
    expect(new Set(fields).size).toBe(fields.length);
  });
});
