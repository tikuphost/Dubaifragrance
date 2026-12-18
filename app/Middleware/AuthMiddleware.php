<?php
declare(strict_types=1);

namespace App\Middleware;

use App\Core\Request;
use App\Core\Response;
use App\Core\Session;

final class AuthMiddleware
{
    public function handle(Request $request): void
    {
        if (!Session::get('user_id')) {
            if ($request->isAjax()) {
                Response::json(['error' => 'Authentication required.'], 401);
            }
            Session::flash('redirect_after_login', $request->path());
            Response::redirect('/account/login');
        }
    }
}
