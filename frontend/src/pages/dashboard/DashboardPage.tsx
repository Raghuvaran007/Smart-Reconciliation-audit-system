import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { authStore } from '../../store/auth.store';
import { uploadsApi } from '../../api/uploads.api';
import { reconciliationApi } from '../../api/reconciliation.api';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { ReconciliationChart } from '../../components/charts/reconciliation-chart';
import { Upload, FileText, CheckCircle, XCircle, AlertCircle, Inbox } from 'lucide-react';
import { AppShell } from '../../components/layout/app-shell';
import { Badge } from '../../components/ui/badge';
import { EmptyState } from '../../components/ui/empty-state';
import { ErrorState } from '../../components/ui/error-state';
import { Skeleton } from '../../components/ui/skeleton';

export const DashboardPage = () => {
  const navigate = useNavigate();
  const { user, logout } = authStore();
  const [selectedUploadId, setSelectedUploadId] = useState<string | null>(null);

  const {
    data: uploads,
    isLoading: uploadsLoading,
    isError: uploadsIsError,
    error: uploadsError,
    refetch: refetchUploads,
  } = useQuery({
    queryKey: ['uploads'],
    queryFn: () => uploadsApi.getAllUploads(),
    enabled: user?.role === 'ADMIN',
  });

  const {
    data: summary,
    isLoading: summaryLoading,
    isError: summaryIsError,
    error: summaryError,
    refetch: refetchSummary,
  } = useQuery({
    queryKey: ['reconciliation-summary', selectedUploadId],
    queryFn: () => reconciliationApi.getSummary(selectedUploadId!),
    enabled: !!selectedUploadId,
  });

  const canUpload = user?.role === 'ADMIN' || user?.role === 'ANALYST';

  const statusBadgeVariant = (status: string) => {
    switch (status) {
      case 'COMPLETED':
        return 'success';
      case 'FAILED':
        return 'danger';
      case 'PROCESSING':
        return 'warning';
      default:
        return 'default';
    }
  };

  return (
    <AppShell
      title="Smart Reconciliation System"
      subtitle={user ? `${user.name} • ${user.role}` : undefined}
      right={
        <>
          {canUpload ? (
            <Button onClick={() => navigate('/uploads')}>
              <Upload className="mr-2 h-4 w-4" />
              Upload file
            </Button>
          ) : null}
          <Button variant="outline" onClick={logout}>
            Logout
          </Button>
        </>
      }
    >
      <div className="mb-6">
        <div className="text-2xl font-bold text-gray-900">Dashboard</div>
        <div className="mt-1 text-sm text-gray-600">
          Review uploads, reconcile results, and navigate to record-level details.
        </div>
      </div>

      {user?.role === 'ADMIN' ? (
        <div className="mb-6">
          <Card>
            <CardHeader className="flex-row items-center justify-between space-y-0">
              <div>
                <CardTitle>Recent uploads</CardTitle>
                <CardDescription>Click an upload to open reconciliation results.</CardDescription>
              </div>
              <Badge variant="info">Admin</Badge>
            </CardHeader>
            <CardContent>
              {uploadsLoading ? (
                <div className="space-y-3">
                  <div className="flex items-center justify-between rounded-lg border border-gray-200 p-3">
                    <div className="flex items-center gap-3">
                      <Skeleton className="h-10 w-10 rounded-md" />
                      <div className="space-y-2">
                        <Skeleton className="h-4 w-48" />
                        <Skeleton className="h-3 w-28" />
                      </div>
                    </div>
                    <Skeleton className="h-6 w-24 rounded-full" />
                  </div>
                  <div className="flex items-center justify-between rounded-lg border border-gray-200 p-3">
                    <div className="flex items-center gap-3">
                      <Skeleton className="h-10 w-10 rounded-md" />
                      <div className="space-y-2">
                        <Skeleton className="h-4 w-52" />
                        <Skeleton className="h-3 w-32" />
                      </div>
                    </div>
                    <Skeleton className="h-6 w-24 rounded-full" />
                  </div>
                </div>
              ) : uploadsIsError ? (
                <ErrorState
                  title="Failed to load uploads"
                  description={(uploadsError as any)?.response?.data?.message || 'Please try again.'}
                  onRetry={refetchUploads}
                />
              ) : uploads && uploads.length > 0 ? (
                <div className="divide-y divide-gray-100 overflow-hidden rounded-lg border border-gray-200 bg-white">
                  {uploads.slice(0, 5).map((upload) => (
                    <button
                      key={upload.id}
                      className="flex w-full items-center justify-between gap-4 px-4 py-4 text-left transition hover:bg-gray-50"
                      onClick={() => {
                        setSelectedUploadId(upload.id);
                        navigate(`/reconciliation/${upload.id}`);
                      }}
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-md bg-gray-50 text-gray-500">
                          <FileText className="h-5 w-5" />
                        </div>
                        <div className="min-w-0">
                          <div className="truncate font-medium text-gray-900">{upload.fileName}</div>
                          <div className="mt-0.5 text-sm text-gray-600">
                            {new Date(upload.createdAt).toLocaleDateString()}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {upload.status === 'COMPLETED' ? (
                          <CheckCircle className="h-4 w-4 text-emerald-600" />
                        ) : null}
                        {upload.status === 'FAILED' ? <XCircle className="h-4 w-4 text-rose-600" /> : null}
                        {upload.status === 'PROCESSING' ? (
                          <AlertCircle className="h-4 w-4 text-amber-600" />
                        ) : null}
                        <Badge variant={statusBadgeVariant(upload.status) as any}>{upload.status}</Badge>
                      </div>
                    </button>
                  ))}
                </div>
              ) : (
                <EmptyState
                  title="No uploads yet"
                  description="Upload a CSV/Excel file to start reconciliation."
                  icon={<Inbox className="h-10 w-10" />}
                  action={
                    canUpload ? (
                      <Button onClick={() => navigate('/uploads')}>
                        <Upload className="mr-2 h-4 w-4" />
                        Upload file
                      </Button>
                    ) : null
                  }
                />
              )}
            </CardContent>
          </Card>
        </div>
      ) : null}

      {selectedUploadId ? (
        summaryLoading ? (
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
            title="Failed to load summary"
            description={(summaryError as any)?.response?.data?.message || 'Please try again.'}
            onRetry={refetchSummary}
            className="mb-6"
          />
        ) : summary ? (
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
                <CardTitle className="text-2xl text-amber-600">
                  {summary.partialMatched.toLocaleString()}
                </CardTitle>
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
        ) : null
      ) : null}

      {selectedUploadId && summary ? (
        <Card>
          <CardHeader>
            <CardTitle>Reconciliation distribution</CardTitle>
            <CardDescription>High-level match distribution for the selected upload.</CardDescription>
          </CardHeader>
          <CardContent>
            <ReconciliationChart data={summary} />
          </CardContent>
        </Card>
      ) : (
        <EmptyState
          title="Select an upload to see reconciliation summary"
          description={
            user?.role === 'ADMIN'
              ? 'Choose one of the recent uploads above.'
              : 'Ask an admin to provide an upload job to explore.'
          }
          icon={<Inbox className="h-10 w-10" />}
        />
      )}

    </AppShell>
  );
};
