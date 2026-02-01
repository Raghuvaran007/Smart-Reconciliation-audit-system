import { useParams, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { recordsApi } from '../../api/records.api';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/card';
import { Spinner } from '../../components/loaders/spinner';
import { useToast } from '../../components/ui/toast';
import { AppShell, BackButton } from '../../components/layout/app-shell';
import { Badge } from '../../components/ui/badge';

const updateSchema = z.object({
  amount: z.number().optional(),
  referenceNumber: z.string().optional(),
  transactionId: z.string().optional(),
  date: z.string().optional(),
});

type UpdateFormData = z.infer<typeof updateSchema>;

export const RecordEditPage = () => {
  const { recordId } = useParams<{ recordId: string }>();
  const navigate = useNavigate();
  const { addToast } = useToast();
  const queryClient = useQueryClient();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<UpdateFormData>({
    resolver: zodResolver(updateSchema),
  });

  const updateMutation = useMutation({
    mutationFn: (data: UpdateFormData) => recordsApi.updateRecord(recordId!, data),
    onSuccess: () => {
      addToast({
        title: 'Record updated',
        description: 'Record has been updated successfully',
        variant: 'success',
      });
      queryClient.invalidateQueries({ queryKey: ['reconciliation-records'] });
      queryClient.invalidateQueries({ queryKey: ['audit-log', 'Record', recordId] });
      navigate(-1);
    },
    onError: (error: any) => {
      addToast({
        title: 'Update failed',
        description: error.response?.data?.message || 'Failed to update record',
        variant: 'error',
      });
    },
  });

  const onSubmit = (data: UpdateFormData) => {
    const updates: any = {};
    if (data.amount !== undefined) updates.amount = data.amount;
    if (data.referenceNumber) updates.referenceNumber = data.referenceNumber;
    if (data.transactionId) updates.transactionId = data.transactionId;
    if (data.date) updates.date = data.date;
    updateMutation.mutate(updates);
  };

  return (
    <AppShell
      title="Edit record"
      subtitle={recordId ? `Record ID: ${recordId}` : undefined}
      right={<BackButton onClick={() => navigate(-1)} label="Back" />}
      className="max-w-2xl"
    >
      <Card>
        <CardHeader className="flex-row items-center justify-between space-y-0">
          <div>
            <CardTitle>Manual correction</CardTitle>
            <CardDescription>Update one or more fields. An audit entry will be created automatically.</CardDescription>
          </div>
          <Badge variant="warning">Write</Badge>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="transactionId">Transaction ID</Label>
                <Input id="transactionId" {...register('transactionId')} placeholder="TXN123" />
                {errors.transactionId ? <p className="text-sm text-rose-600">{errors.transactionId.message}</p> : null}
              </div>
              <div className="space-y-2">
                <Label htmlFor="amount">Amount</Label>
                <Input id="amount" type="number" step="0.01" {...register('amount', { valueAsNumber: true })} placeholder="1000" />
                {errors.amount ? <p className="text-sm text-rose-600">{errors.amount.message}</p> : null}
              </div>
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="referenceNumber">Reference Number</Label>
                <Input id="referenceNumber" {...register('referenceNumber')} placeholder="REF-001" />
                {errors.referenceNumber ? <p className="text-sm text-rose-600">{errors.referenceNumber.message}</p> : null}
              </div>
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="date">Date</Label>
                <Input id="date" type="date" {...register('date')} />
                {errors.date ? <p className="text-sm text-rose-600">{errors.date.message}</p> : null}
              </div>
            </div>

            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <Button type="submit" disabled={updateMutation.isPending}>
                {updateMutation.isPending ? (
                  <>
                    <Spinner size="sm" />
                    <span className="ml-2">Saving…</span>
                  </>
                ) : (
                  'Save changes'
                )}
              </Button>
              <Button type="button" variant="outline" onClick={() => navigate(-1)}>
                Cancel
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </AppShell>
  );
};
