import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { uploadsApi } from '../../api/uploads.api';
import { Button } from '../../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/card';
import { Spinner } from '../../components/loaders/spinner';
import { useToast } from '../../components/ui/toast';
import { Upload, FileText } from 'lucide-react';
import { AppShell, BackButton } from '../../components/layout/app-shell';
import { EmptyState } from '../../components/ui/empty-state';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../components/ui/table';

export const UploadPage = () => {
  const navigate = useNavigate();
  const { addToast } = useToast();
  const queryClient = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string[][]>([]);

  const uploadMutation = useMutation({
    mutationFn: (file: File) => uploadsApi.uploadFile(file),
    onSuccess: (data) => {
      addToast({
        title: 'Upload started',
        description: 'File is being processed',
        variant: 'success',
      });
      queryClient.invalidateQueries({ queryKey: ['uploads'] });
      navigate(`/uploads/${data.uploadJobId}/status`);
    },
    onError: (error: any) => {
      addToast({
        title: 'Upload failed',
        description: error.response?.data?.message || 'Failed to upload file',
        variant: 'error',
      });
    },
  });

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file type
    const validTypes = [
      'text/csv',
      'application/vnd.ms-excel',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    ];
    if (!validTypes.includes(file.type) && !file.name.endsWith('.csv')) {
      addToast({
        title: 'Invalid file type',
        description: 'Please upload a CSV or Excel file',
        variant: 'error',
      });
      return;
    }

    setSelectedFile(file);

    // Preview CSV (first 20 rows)
    if (file.type === 'text/csv' || file.name.endsWith('.csv')) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const text = e.target?.result as string;
        const lines = text.split('\n').slice(0, 21); // Header + 20 rows
        const rows = lines.map((line) => line.split(',').map((cell) => cell.trim()));
        setPreview(rows);
      };
      reader.readAsText(file);
    }
  };

  const handleUpload = () => {
    if (!selectedFile) {
      addToast({
        title: 'No file selected',
        description: 'Please select a file to upload',
        variant: 'error',
      });
      return;
    }
    uploadMutation.mutate(selectedFile);
  };

  return (
    <AppShell
      title="Upload"
      subtitle="Upload a CSV/Excel file for reconciliation."
      right={<BackButton onClick={() => navigate('/dashboard')} label="Dashboard" />}
      className="max-w-4xl"
    >
      <Card>
        <CardHeader>
          <CardTitle>Upload transaction file</CardTitle>
          <CardDescription>
            Expected headers: <span className="font-medium text-gray-700">transactionId</span>,{' '}
            <span className="font-medium text-gray-700">referenceNumber</span>,{' '}
            <span className="font-medium text-gray-700">amount</span>,{' '}
            <span className="font-medium text-gray-700">date</span>
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="rounded-lg border border-dashed border-gray-300 bg-white p-8 text-center">
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv,.xlsx,.xls"
              onChange={handleFileSelect}
              className="hidden"
            />
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-gray-50 text-gray-500">
              <Upload className="h-6 w-6" />
            </div>
            <p className="text-sm font-medium text-gray-900">{selectedFile ? selectedFile.name : 'No file selected'}</p>
            <p className="mt-1 text-sm text-gray-600">Max size follows backend limits. Preview shows first 20 rows only.</p>
            <div className="mt-5 flex items-center justify-center gap-2">
              <Button variant="outline" onClick={() => fileInputRef.current?.click()} disabled={uploadMutation.isPending}>
                <FileText className="mr-2 h-4 w-4" />
                Select file
              </Button>
              <Button onClick={handleUpload} disabled={!selectedFile || uploadMutation.isPending}>
                {uploadMutation.isPending ? (
                  <>
                    <Spinner size="sm" />
                    <span className="ml-2">Uploading…</span>
                  </>
                ) : (
                  'Upload'
                )}
              </Button>
            </div>
          </div>

          {preview.length > 0 ? (
            <div className="space-y-2">
              <div className="flex items-end justify-between">
                <div>
                  <div className="text-sm font-semibold text-gray-900">Preview</div>
                  <div className="text-xs text-gray-600">First 20 rows (client-side parse for CSV only).</div>
                </div>
              </div>
              <div className="overflow-hidden rounded-lg border border-gray-200">
                <div className="max-h-96 overflow-auto">
                  <Table>
                    <TableHeader>
                      <tr>
                        {preview[0]?.map((header, idx) => (
                          <TableHead key={idx}>{header || `Column ${idx + 1}`}</TableHead>
                        ))}
                      </tr>
                    </TableHeader>
                    <TableBody>
                      {preview.slice(1, 21).map((row, rowIdx) => (
                        <TableRow key={rowIdx}>
                          {row.map((cell, cellIdx) => (
                            <TableCell key={cellIdx} className="whitespace-nowrap text-gray-800">
                              {cell || '—'}
                            </TableCell>
                          ))}
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </div>
            </div>
          ) : (
            <EmptyState
              title="No preview available"
              description="Select a CSV file to see a 20-row preview before uploading."
            />
          )}
        </CardContent>
      </Card>
    </AppShell>
  );
};
