import { useParams, useNavigate } from 'react-router-dom';
import { Button } from '../../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/card';
import { History } from 'lucide-react';
import { AppShell, BackButton } from '../../components/layout/app-shell';
import { Badge } from '../../components/ui/badge';

export const RecordDetailPage = () => {
  const { recordId } = useParams<{ recordId: string }>();
  const navigate = useNavigate();

  return (
    <AppShell
      title="Record"
      subtitle={recordId ? `Record ID: ${recordId}` : undefined}
      right={<BackButton onClick={() => navigate(-1)} label="Back" />}
      className="max-w-4xl"
    >
      <Card>
        <CardHeader className="flex-row items-center justify-between space-y-0">
          <div>
            <CardTitle>Record details</CardTitle>
            <CardDescription>View record-level actions and navigation.</CardDescription>
          </div>
          <Badge variant="info">Record</Badge>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <Button variant="outline" onClick={() => navigate(`/audit/Record/${recordId}`)} className="w-full">
              <History className="mr-2 h-4 w-4" />
              View audit timeline
            </Button>
          </div>
        </CardContent>
      </Card>
    </AppShell>
  );
};
