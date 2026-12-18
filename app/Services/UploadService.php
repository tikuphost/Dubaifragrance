<?php
declare(strict_types=1);

namespace App\Services;

use RuntimeException;

/**
 * Secure image upload service using finfo MIME verification and path confinement.
 */
final class UploadService
{
    private const ALLOWED_MIME = [
        'image/jpeg' => 'jpg',
        'image/png' => 'png',
        'image/webp' => 'webp',
    ];
    private const MAX_BYTES = 5_242_880; // 5 MB

    public function storeImage(array $file, string $subFolder = 'products'): string
    {
        if (($file['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_OK) {
            throw new RuntimeException('File upload failed with error code ' . (int) ($file['error'] ?? -1));
        }
        if ((int) ($file['size'] ?? 0) > self::MAX_BYTES) {
            throw new RuntimeException('Image exceeds the maximum allowed size of 5 MB.');
        }

        $tmpPath = (string) $file['tmp_name'];
        $finfo = new \finfo(FILEINFO_MIME_TYPE);
        $mime = $finfo->file($tmpPath);
        if (!is_string($mime) || !isset(self::ALLOWED_MIME[$mime])) {
            throw new RuntimeException('Unsupported image format. Only JPG, PNG, and WebP are permitted.');
        }

        $safeFolder = preg_replace('/[^a-z0-9_-]/i', '', $subFolder) ?: 'products';
        $baseUploadDir = realpath(dirname(__DIR__, 2) . '/public/uploads') ?: (dirname(__DIR__, 2) . '/public/uploads');
        $targetDir = $baseUploadDir . '/' . $safeFolder;
        if (!is_dir($targetDir)) {
            mkdir($targetDir, 0755, true);
        }

        $filename = date('Ymd') . '_' . bin2hex(random_bytes(12)) . '.' . self::ALLOWED_MIME[$mime];
        $destination = $targetDir . '/' . $filename;

        if (!move_uploaded_file($tmpPath, $destination)) {
            throw new RuntimeException('Failed to store uploaded image on server.');
        }

        return '/uploads/' . $safeFolder . '/' . $filename;
    }
}
