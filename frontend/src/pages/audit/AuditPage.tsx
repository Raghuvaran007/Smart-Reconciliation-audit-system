import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { auditApi } from '../../api/audit.api';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/card';
import { Spinner } from '../../components/loaders/spinner';
import dayjs from 'dayjs';
import { Clock, User, FileText } from 'lucide-react';
import { AppShell, BackButton } from '../../components/layout/app-shell';
import { EmptyState } from '../../components/ui/empty-state';
import { ErrorState } from '../../components/ui/error-state';
import { Badge } from '../../components/ui/badge';

export const AuditPage = () => {
  const { entityType, entityId } = useParams<{ entityType: 'Record' | 'UploadJob'; entityId: string }>();
  const navigate = useNavigate();

  const { data: auditLog, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['audit-log', entityType, entityId],
    queryFn: () => auditApi.getAuditLog(entityType!, entityId!),
    enabled: !!entityType && !!entityId,
  });

  if (isLoading) {
    return (
      <AppShell title="Audit timeline" subtitle={entityType && entityId ? `${entityType}: ${entityId}` : undefined}>
        <div className="flex items-center justify-center py-24">
          <Spinner size="lg" />
        </div>
      </AppShell>
    );
  }

  const getDiffDisplay = (oldValue: Record<string, any>, newValue: Record<string, any>) => {
    const changes: Array<{ field: string; old: any; new: any }> = [];
    const allKeys = new Set([...Object.keys(oldValue), ...Object.keys(newValue)]);
    allKeys.forEach((key) => {
      if (oldValue[key] !== newValue[key]) {
        changes.push({
          field: key,
          old: oldValue[key],
          new: newValue[key],
        });
      }
    });
    return changes;
  };

  return (
    <AppShell
      title="Audit timeline"
      subtitle={entityType && entityId ? `${entityType}: ${entityId}` : undefined}
      right={<BackButton onClick={() => navigate(-1)} label="Back" />}
      className="max-w-4xl"
    >
      {isError ? (
        <ErrorState
          title="Failed to load audit timeline"
          description={(error as any)?.response?.data?.message || 'Please try again.'}
          onRetry={refetch}
        />
      ) : (
        <Card>
          <CardHeader className="flex-row items-center justify-between space-y-0">
            <div>
              <CardTitle>Changes</CardTitle>
              <CardDescription>Immutable history of updates for this entity.</CardDescription>
            </div>
            {entityType ? <Badge variant="info">{entityType}</Badge> : null}
          </CardHeader>
          <CardContent>
            {auditLog && auditLog.length > 0 ? (
              <div className="space-y-6">
                {auditLog.map((entry, index) => {
                  const changes = getDiffDisplay(entry.oldValue, entry.newValue);
                  const sourceVariant = entry.source === 'MANUAL' ? 'warning' : 'default';

                  return (
                    <div key={index} className="relative rounded-lg border border-gray-200 bg-white p-4">
                      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex items-center gap-2 text-sm text-gray-700">
                          <Clock className="h-4 w-4 text-gray-500" />
                          <span className="font-medium text-gray-900">
                            {dayjs(entry.timestamp).format('YYYY-MM-DD HH:mm:ss')}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge variant={sourceVariant as any}>{entry.source}</Badge>
                        </div>
                      </div>

                      <div className="mt-3 flex items-center gap-2 text-sm text-gray-700">
                        <User className="h-4 w-4 text-gray-500" />
                        <span className="font-medium text-gray-900">{entry.changedByName}</span>
                      </div>

                      {changes.length > 0 ? (
                        <div className="mt-4 space-y-2">
                          <div className="text-sm font-semibold text-gray-900">Diff</div>
                          <div className="divide-y divide-gray-100 overflow-hidden rounded-lg border border-gray-200">
                            {changes.map((change, idx) => (
                              <div key={idx} className="grid grid-cols-1 gap-2 p-3 sm:grid-cols-3 sm:items-center">
                                <div className="text-sm font-medium text-gray-900">{change.field}</div>
                                <div className="text-sm text-rose-700">
                                  <span className="text-gray-500">Old:</span> {String(change.old ?? 'N/A')}
                                </div>
                                <div className="text-sm text-emerald-700">
                                  <span className="text-gray-500">New:</span> {String(change.new ?? 'N/A')}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      ) : (
                        <div className="mt-4 text-sm text-gray-600">No field-level changes detected.</div>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              <EmptyState
                title="No audit entries"
                description="No audit events were found for this entity."
                icon={<FileText className="h-10 w-10" />}
              />
            )}
          </CardContent>
        </Card>
      )}
    </AppShell>
  );
};
