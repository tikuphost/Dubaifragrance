<?php
declare(strict_types=1);

namespace App\Core;

/**
 * Lightweight MVC Router supporting route parameters and middleware pipelines.
 */
final class Router
{
    /** @var array<int, array{method:string, pattern:string, regex:string, handler:callable|array, middleware:array}> */
    private array $routes = [];

    public function get(string $pattern, callable|array $handler, array $middleware = []): void
    {
        $this->add('GET', $pattern, $handler, $middleware);
    }

    public function post(string $pattern, callable|array $handler, array $middleware = []): void
    {
        $this->add('POST', $pattern, $handler, $middleware);
    }

    private function add(string $method, string $pattern, callable|array $handler, array $middleware): void
    {
        $normalized = '/' . trim($pattern, '/');
        if ($normalized !== '/') {
            $normalized = rtrim($normalized, '/');
        }
        $regex = preg_replace('/\{([a-zA-Z_][a-zA-Z0-9_]*)\}/', '(?P<$1>[^/]+)', $normalized);
        $this->routes[] = [
            'method' => $method,
            'pattern' => $normalized,
            'regex' => '#^' . $regex . '$#',
            'handler' => $handler,
            'middleware' => $middleware,
        ];
    }

    public function dispatch(Request $request): void
    {
        $method = $request->method();
        $path = $request->path();

        foreach ($this->routes as $route) {
            if ($route['method'] !== $method) {
                continue;
            }
            if (!preg_match($route['regex'], $path, $matches)) {
                continue;
            }

            $params = array_filter($matches, static fn ($k) => !is_int($k), ARRAY_FILTER_USE_KEY);

            foreach ($route['middleware'] as $mw) {
                if (is_string($mw)) {
                    (new $mw())->handle($request);
                } elseif (is_array($mw)) {
                    [$class, $arg] = $mw;
                    (new $class($arg))->handle($request);
                }
            }

            if (is_array($route['handler'])) {
                [$controllerClass, $action] = $route['handler'];
                $controller = new $controllerClass();
                $controller->$action($request, $params);
                return;
            }

            ($route['handler'])($request, $params);
            return;
        }

        http_response_code(404);
        Response::view('store/404', ['pageTitle' => 'Page Not Found — DubaiFragrance.my'], 'layouts/main', 404);
    }
}
