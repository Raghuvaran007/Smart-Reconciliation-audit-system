import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { uploadsApi } from '../../api/uploads.api';
import { reconciliationApi } from '../../api/reconciliation.api';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '../../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/card';
import { Spinner } from '../../components/loaders/spinner';
import { useToast } from '../../components/ui/toast';
import { CheckCircle, XCircle, Loader2, RefreshCw } from 'lucide-react';
import { authStore } from '../../store/auth.store';
import { AppShell, BackButton } from '../../components/layout/app-shell';
import { Badge } from '../../components/ui/badge';
import { EmptyState } from '../../components/ui/empty-state';
import { ErrorState } from '../../components/ui/error-state';

export const UploadStatusPage = () => {
  const { uploadJobId } = useParams<{ uploadJobId: string }>();
  const navigate = useNavigate();
  const { addToast } = useToast();
  const { user } = authStore();
  const queryClient = useQueryClient();

  const {
    data: uploadStatus,
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ['upload-status', uploadJobId],
    queryFn: () => uploadsApi.getUploadStatus(uploadJobId!),
    enabled: !!uploadJobId,
    refetchInterval: (query) => {
      const data = query.state.data;
      return data?.status === 'PROCESSING' ? 3000 : false;
    },
  });

  const triggerReconciliationMutation = useMutation({
    mutationFn: (rulesetId: string) =>
      reconciliationApi.triggerReconciliation(uploadJobId!, rulesetId),
    onSuccess: () => {
      addToast({
        title: 'Reconciliation started',
        description: 'Reconciliation process has been initiated',
        variant: 'success',
      });
      queryClient.invalidateQueries({ queryKey: ['reconciliation-summary', uploadJobId] });
      setTimeout(() => {
        navigate(`/reconciliation/${uploadJobId}`);
      }, 2000);
    },
    onError: (error: any) => {
      addToast({
        title: 'Failed to start reconciliation',
        description: error.response?.data?.message || 'An error occurred',
        variant: 'error',
      });
    },
  });

  const canTriggerReconciliation =
    (user?.role === 'ADMIN' || user?.role === 'ANALYST') &&
    uploadStatus?.status === 'COMPLETED';

  const handleTriggerReconciliation = () => {
    triggerReconciliationMutation.mutate('default');
  };

  if (isLoading) {
    return (
      <AppShell title="Upload status" subtitle={uploadJobId ? `Upload Job: ${uploadJobId}` : undefined}>
        <div className="flex items-center justify-center py-24">
          <Spinner size="lg" />
        </div>
      </AppShell>
    );
  }

  if (isError) {
    return (
      <AppShell title="Upload status" subtitle={uploadJobId ? `Upload Job: ${uploadJobId}` : undefined}>
        <ErrorState
          title="Failed to load upload status"
          description={(error as any)?.response?.data?.message || 'Please try again.'}
          onRetry={refetch}
        />
      </AppShell>
    );
  }

  if (!uploadStatus) {
    return (
      <AppShell title="Upload status" subtitle={uploadJobId ? `Upload Job: ${uploadJobId}` : undefined}>
        <EmptyState
          title="Upload job not found"
          description="The upload job may have expired or the ID is incorrect."
          action={<Button onClick={() => navigate('/dashboard')}>Back to dashboard</Button>}
        />
      </AppShell>
    );
  }

  const statusVariant =
    uploadStatus.status === 'COMPLETED'
      ? 'success'
      : uploadStatus.status === 'FAILED'
        ? 'danger'
        : 'warning';

  return (
    <AppShell
      title="Upload status"
      subtitle={uploadStatus.fileName ? `File: ${uploadStatus.fileName}` : undefined}
      right={<BackButton onClick={() => navigate('/dashboard')} label="Dashboard" />}
      className="max-w-4xl"
    >
      <Card>
        <CardHeader className="flex-row items-start justify-between space-y-0">
          <div>
            <CardTitle>Status</CardTitle>
            <CardDescription>Tracking async processing (polls every few seconds).</CardDescription>
          </div>
          <Badge variant={statusVariant as any}>{uploadStatus.status}</Badge>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-start gap-4 rounded-lg border border-gray-200 bg-white p-4">
            {uploadStatus.status === 'PROCESSING' ? (
              <Loader2 className="mt-0.5 h-6 w-6 text-blue-600 animate-spin" />
            ) : null}
            {uploadStatus.status === 'COMPLETED' ? (
              <CheckCircle className="mt-0.5 h-6 w-6 text-emerald-600" />
            ) : null}
            {uploadStatus.status === 'FAILED' ? <XCircle className="mt-0.5 h-6 w-6 text-rose-600" /> : null}
            <div className="min-w-0">
              <div className="text-sm font-semibold text-gray-900">
                {uploadStatus.status === 'PROCESSING' ? 'Processing' : null}
                {uploadStatus.status === 'COMPLETED' ? 'Completed' : null}
                {uploadStatus.status === 'FAILED' ? 'Failed' : null}
              </div>
              <div className="mt-1 text-sm text-gray-600">
                {uploadStatus.status === 'PROCESSING'
                  ? 'Your file is being processed. You can leave this page; status will update when you return.'
                  : null}
                {uploadStatus.status === 'COMPLETED'
                  ? `${uploadStatus.recordCount?.toLocaleString() || 0} records processed successfully.`
                  : null}
                {uploadStatus.status === 'FAILED'
                  ? uploadStatus.error || 'An error occurred during processing.'
                  : null}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {uploadStatus.status === 'COMPLETED' ? (
              <Button variant="outline" onClick={() => navigate(`/reconciliation/${uploadJobId}`)} className="w-full">
                View reconciliation results
              </Button>
            ) : (
              <Button variant="outline" disabled className="w-full">
                View reconciliation results
              </Button>
            )}

            {canTriggerReconciliation ? (
              <Button onClick={handleTriggerReconciliation} disabled={triggerReconciliationMutation.isPending} className="w-full">
                {triggerReconciliationMutation.isPending ? (
                  <>
                    <Spinner size="sm" />
                    <span className="ml-2">Starting…</span>
                  </>
                ) : (
                  <>
                    <RefreshCw className="mr-2 h-4 w-4" />
                    Start reconciliation
                  </>
                )}
              </Button>
            ) : (
              <Button disabled className="w-full">
                Start reconciliation
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </AppShell>
  );
};
