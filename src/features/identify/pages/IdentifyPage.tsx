import { useRef, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import {
  Alert, Box, Button, FileInput, Group,
  Image, Paper, Stack, Text, Title, Center
} from '@mantine/core';
import {
  IconAlertTriangle, IconCamera, IconPhoto,
} from '@tabler/icons-react';
import { ResultCard, PlaceholderResultCard } from '../components/ResultCards';
import { resizeImageToBase64 } from '../utils/resizeImageToBase64';
import { supabase } from '../../../lib/supabaseClient';
import type { ChangeEvent } from 'react';
import type { IdentificationResult, ApiError } from '../../../types/api';

/**
 * Upload-and-identify page, open to anonymous users. Flow: pick/capture photo ->
 * downscale to base64 -> POST to the Flask API (with the Supabase JWT if signed in) -> show result.
 */
export function IdentifyPage() {
  const queryClient = useQueryClient();
  // Hidden input used to open the camera directly; a ref because we only need to call .click() on it.
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<IdentificationResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  function handleFileChange(selectedFile: File | null) {
    setFile(selectedFile);
    setResult(null);
    setError(null);
    setPreviewUrl(selectedFile ? URL.createObjectURL(selectedFile) : null);
  }

  function handleCameraCapture(event: ChangeEvent<HTMLInputElement>) {
    const selectedFile = event.target.files?.[0] || null;
    handleFileChange(selectedFile);
    // Clear so re-capturing the same file still fires onChange.
    event.target.value = '';
  }

  async function handleSubmit() {
    if (!file) return;
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const image = await resizeImageToBase64(file);
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';

      // Token is optional: the server only saves the submission when it can identify the user.
      const {
        data: { session },
      } = await supabase.auth.getSession();
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (session) headers.Authorization = `Bearer ${session.access_token}`;

      const response = await fetch(`${apiUrl}/api/identify`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ image, mimeType: 'image/jpeg' }),
      });

      const data: IdentificationResult | ApiError = await response.json();
      if (!response.ok) throw new Error('error' in data ? data.error : 'Identification failed');
      if ('error' in data) throw new Error(data.error);
      setResult(data);
      if (data.saved && session?.user) {
        // Key must match the one in SubmissionsPage.
        queryClient.invalidateQueries({ queryKey: ['submissions', session.user.id] });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Identification failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <Box style={{
      minHeight: 'calc(100vh - 56px)',
      display: 'flex',
      padding: '25px', paddingTop: '50px', margin: '-16px', background: 'radial-gradient(circle at 15% 20%, #dbddd5 0%, #eaecea 55%)'
    }}>

      <Stack gap="lg" maw={960} mx="auto" align="center" >
        <Stack gap={4} align="center">
          <Title order={2}>Identify your item</Title>
          <Text >Upload a photo to identify whether your item is recyclable.</Text>
        </Stack>

        <Group align="flex-start" justify="center" wrap="wrap" gap="lg">
          <Paper withBorder radius="md" p="md" w={375} h={400}>
            <Stack gap="md" h="100%">
              <FileInput
                label="Item photo"
                placeholder="Choose an image"
                accept="image/*"
                value={file}
                onChange={handleFileChange}
                leftSection={<IconPhoto size={16} />}
                clearable
              />

              <input
                ref={cameraInputRef}
                type="file"
                accept="image/*"
                capture="environment"
                onChange={handleCameraCapture}
                style={{ display: 'none' }}
              />
              
              <Center>
                <Button
                  variant="light"
                  style={{ maxWidth: '50%' }}
                  leftSection={<IconCamera size={16} />}
                  onClick={() => cameraInputRef.current?.click()}
                >
                  Take Photo
                </Button>
              </Center>

              <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 0 }}>
                {previewUrl ? (
                  <Image src={previewUrl} alt="Preview" radius="sm" mah="100%" fit="contain" />
                ) : (
                  <Text c="dimmed" size="sm">
                    No image selected
                  </Text>
                )}
              </div>

              <Group justify="center">
                <Button onClick={handleSubmit} disabled={!file || loading} loading={loading}>
                  Identify
                </Button>
              </Group>
            </Stack>
          </Paper>

          <div style={{ width: 375, minHeight: 400, display: 'flex', flexDirection: 'column' }}>
            {error && (
              <Alert color="red" title="Error" icon={<IconAlertTriangle size={18} />} style={{ flex: 1 }}>
                {error}
              </Alert>
            )}

            {result && <ResultCard result={result} linkDisabled={false} />}

            {!error && !result && <PlaceholderResultCard loading={loading} />}
          </div>
        </Group>
      </Stack>
    </Box>
  );
}

