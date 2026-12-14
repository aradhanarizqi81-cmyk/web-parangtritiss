<?php
require 'vendor/autoload.php';
echo \Illuminate\Support\Facades\Schema::hasTable('promo_logs') ? 'exists' : 'not found';