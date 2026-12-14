<?php

namespace App\Policies;

use App\Models\Promo;
use App\Models\User;
use Illuminate\Auth\Access\HandlesAuthorization;

class PromoPolicy
{
    use HandlesAuthorization;

    /**
     * Create a new policy instance.
     */
    public function __construct()
    {
        //
    }

    /**
     * Determine if the user can view the promo.
     */
    public function view(User $user, Promo $promo = null)
    {
        return $user->isAdmin();
    }

    /**
     * Determine if the user can view the promo listing.
     */
    public function viewAny(User $user)
    {
        return $user->isAdmin();
    }

    /**
     * Determine if the user can create promos.
     */
    public function create(User $user)
    {
        return $user->isAdmin();
    }

    /**
     * Determine if the user can update the promo.
     */
    public function update(User $user, Promo $promo)
    {
        return $user->isAdmin();
    }

    /**
     * Determine if the user can delete the promo.
     */
    public function delete(User $user, Promo $promo)
    {
        return $user->isAdmin();
    }

    /**
     * Determine if the user can toggle the promo status.
     */
    public function toggle(User $user, Promo $promo)
    {
        return $user->isAdmin();
    }

    /**
     * Determine if the user can view audit logs.
     */
    public function viewAuditLog(User $user, $promoId)
    {
        return $user->isAdmin();
    }
}