import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { reconciliationApi } from '../../api/reconciliation.api';
import { Button } from '../../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/card';
import { Spinner } from '../../components/loaders/spinner';
import { ReconciliationChart } from '../../components/charts/reconciliation-chart';
import { Eye, Edit } from 'lucide-react';
import { authStore } from '../../store/auth.store';
import type { MatchStatus } from '../../types';
import { AppShell, BackButton } from '../../components/layout/app-shell';
import { Badge } from '../../components/ui/badge';
import { EmptyState } from '../../components/ui/empty-state';
import { ErrorState } from '../../components/ui/error-state';
import { Skeleton } from '../../components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../components/ui/table';

export const ReconciliationPage = () => {
  const { uploadJobId } = useParams<{ uploadJobId: string }>();
  const navigate = useNavigate();
  const { user } = authStore();
  const [statusFilter, setStatusFilter] = useState<MatchStatus | 'all'>('all');
  const [page, setPage] = useState(1);
  const limit = 20;

  const {
    data: summary,
    isLoading: summaryLoading,
    isError: summaryIsError,
    error: summaryError,
    refetch: refetchSummary,
  } = useQuery({
    queryKey: ['reconciliation-summary', uploadJobId],
    queryFn: () => reconciliationApi.getSummary(uploadJobId!),
    enabled: !!uploadJobId,
  });

  const {
    data: recordsData,
    isLoading: recordsLoading,
    isError: recordsIsError,
    error: recordsError,
    refetch: refetchRecords,
  } = useQuery({
    queryKey: ['reconciliation-records', uploadJobId, statusFilter, page],
    queryFn: () =>
      reconciliationApi.getRecords(uploadJobId!, {
        status: statusFilter === 'all' ? undefined : statusFilter.toLowerCase() as any,
        page,
        limit,
      }),
    enabled: !!uploadJobId,
  });

  const canEdit = user?.role === 'ADMIN' || user?.role === 'ANALYST';

  const statusVariant = (status: MatchStatus) => {
    switch (status) {
      case 'MATCHED':
        return 'success';
      case 'PARTIAL':
        return 'warning';
      case 'UNMATCHED':
        return 'danger';
      case 'DUPLICATE':
        return 'purple';
      default:
        return 'default';
    }
  };

  return (
    <AppShell
      title="Reconciliation"
      subtitle={uploadJobId ? `Upload Job: ${uploadJobId}` : undefined}
      right={<BackButton onClick={() => navigate('/dashboard')} label="Dashboard" />}
    >
      {summaryLoading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-5">
          {Array.from({ length: 5 }).map((_, idx) => (
            <Card key={idx}>
              <CardHeader className="pb-2">
                <Skeleton className="h-3 w-24" />
                <Skeleton className="mt-2 h-7 w-20" />
              </CardHeader>
            </Card>
          ))}
        </div>
      ) : summaryIsError ? (
        <ErrorState
          title="Failed to load reconciliation summary"
          description={(summaryError as any)?.response?.data?.message || 'Please try again.'}
          onRetry={refetchSummary}
          className="mb-6"
        />
      ) : summary ? (
        <>
          <div className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-5">
            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Total records</CardDescription>
                <CardTitle className="text-2xl">{summary.totalRecords.toLocaleString()}</CardTitle>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Matched</CardDescription>
                <CardTitle className="text-2xl text-emerald-600">{summary.matched.toLocaleString()}</CardTitle>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Partial match</CardDescription>
                <CardTitle className="text-2xl text-amber-600">{summary.partialMatched.toLocaleString()}</CardTitle>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Unmatched</CardDescription>
                <CardTitle className="text-2xl text-rose-600">{summary.unmatched.toLocaleString()}</CardTitle>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Accuracy</CardDescription>
                <CardTitle className="text-2xl">{summary.accuracyPercentage}%</CardTitle>
              </CardHeader>
            </Card>
          </div>

          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Distribution</CardTitle>
              <CardDescription>Match distribution across reconciliation statuses.</CardDescription>
            </CardHeader>
            <CardContent>
              <ReconciliationChart data={summary} />
            </CardContent>
          </Card>
        </>
      ) : (
        <EmptyState
          title="No summary available"
          description="This upload job does not have reconciliation summary data yet."
        />
      )}

      <Card>
        <CardHeader className="flex-row items-center justify-between space-y-0">
          <div>
            <CardTitle>Reconciled records</CardTitle>
            <CardDescription>Filter and review records. Pagination is server-driven.</CardDescription>
          </div>
          <div className="flex items-center gap-2">
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value as MatchStatus | 'all');
                setPage(1);
              }}
              className="h-10 rounded-md border border-gray-300 bg-white px-3 text-sm text-gray-900 shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All status</option>
              <option value="MATCHED">Matched</option>
              <option value="PARTIAL">Partial</option>
              <option value="UNMATCHED">Unmatched</option>
              <option value="DUPLICATE">Duplicate</option>
            </select>
          </div>
        </CardHeader>
        <CardContent>
          {recordsLoading ? (
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <Skeleton className="h-10 w-36" />
                <Skeleton className="h-10 w-28" />
                <Skeleton className="h-10 w-28" />
                <Skeleton className="h-10 w-28" />
              </div>
              <div className="rounded-lg border border-gray-200">
                <div className="p-4">
                  <Spinner />
                </div>
              </div>
            </div>
          ) : recordsIsError ? (
            <ErrorState
              title="Failed to load records"
              description={(recordsError as any)?.response?.data?.message || 'Please try again.'}
              onRetry={refetchRecords}
            />
          ) : recordsData && recordsData.data.length > 0 ? (
            <>
              <div className="overflow-hidden rounded-lg border border-gray-200">
                <div className="max-h-[520px] overflow-auto">
                  <Table>
                    <TableHeader>
                      <tr>
                        <TableHead>Transaction ID</TableHead>
                        <TableHead>Amount</TableHead>
                        <TableHead>Reference</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Matched fields</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </tr>
                    </TableHeader>
                    <TableBody>
                      {recordsData.data.map((record) => (
                        <TableRow key={record.recordId}>
                          <TableCell className="whitespace-nowrap font-medium">{record.transactionId}</TableCell>
                          <TableCell className="whitespace-nowrap">{record.amount?.toLocaleString()}</TableCell>
                          <TableCell className="whitespace-nowrap text-gray-700">{record.referenceNumber || '—'}</TableCell>
                          <TableCell className="whitespace-nowrap">
                            <Badge variant={statusVariant(record.matchStatus) as any}>{record.matchStatus}</Badge>
                          </TableCell>
                          <TableCell className="text-gray-700">
                            <div className="space-y-1">
                              {record.matchedFields?.length ? (
                                <div className="text-emerald-700">
                                  ✓ <span className="text-gray-700">{record.matchedFields.join(', ')}</span>
                                </div>
                              ) : null}
                              {record.mismatchedFields?.length ? (
                                <div className="text-rose-700">
                                  ✗ <span className="text-gray-700">{record.mismatchedFields.join(', ')}</span>
                                </div>
                              ) : null}
                              {!record.matchedFields?.length && !record.mismatchedFields?.length ? (
                                <span className="text-gray-500">—</span>
                              ) : null}
                            </div>
                          </TableCell>
                          <TableCell className="whitespace-nowrap text-right">
                            <div className="inline-flex items-center gap-2">
                              <Button variant="outline" size="sm" onClick={() => navigate(`/records/${record.recordId}`)}>
                                <Eye className="mr-2 h-4 w-4" />
                                View
                              </Button>
                              {canEdit ? (
                                <Button variant="outline" size="sm" onClick={() => navigate(`/records/${record.recordId}/edit`)}>
                                  <Edit className="mr-2 h-4 w-4" />
                                  Edit
                                </Button>
                              ) : null}
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </div>

              <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="text-sm text-gray-600">
                  Showing {((page - 1) * limit) + 1}–{Math.min(page * limit, recordsData.pagination.total)} of{' '}
                  {recordsData.pagination.total.toLocaleString()}
                </div>
                <div className="flex items-center gap-2">
                  <Button variant="outline" size="sm" onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1}>
                    Previous
                  </Button>
                  <div className="text-sm text-gray-600">
                    Page <span className="font-medium text-gray-900">{page}</span> / {recordsData.pagination.pages}
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPage((p) => p + 1)}
                    disabled={page >= recordsData.pagination.pages}
                  >
                    Next
                  </Button>
                </div>
              </div>
            </>
          ) : (
            <EmptyState
              title="No records found"
              description="Try changing filters or come back after reconciliation completes."
            />
          )}
        </CardContent>
      </Card>
    </AppShell>
  );
};
