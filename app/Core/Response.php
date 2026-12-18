<?php
declare(strict_types=1);

namespace App\Core;

final class Response
{
    public static function json(array $payload, int $status = 200): never
    {
        http_response_code($status);
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
        exit;
    }

    public static function redirect(string $url, int $status = 302): never
    {
        http_response_code($status);
        header('Location: ' . $url);
        exit;
    }

    public static function view(string $template, array $data = [], ?string $layout = 'layouts/main', int $status = 200): void
    {
        http_response_code($status);
        $viewsRoot = dirname(__DIR__) . '/Views/';
        $viewFile = $viewsRoot . ltrim($template, '/') . '.php';
        if (!is_file($viewFile)) {
            throw new \RuntimeException("View template not found: {$template}");
        }

        extract($data, EXTR_SKIP);

        ob_start();
        require $viewFile;
        $content = (string) ob_get_clean();

        if ($layout !== null) {
            $layoutFile = $viewsRoot . ltrim($layout, '/') . '.php';
            if (is_file($layoutFile)) {
                require $layoutFile;
                return;
            }
        }
        echo $content;
    }

    public static function escape(?string $value): string
    {
        return htmlspecialchars((string) $value, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
    }
}
