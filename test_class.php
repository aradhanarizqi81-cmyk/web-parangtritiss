<?php
// test_class.php
require 'vendor/autoload.php';

$class = 'App\Http\Controllers\Api\V1\Admin\PromoController';
$c = new ReflectionClass($class);
echo 'File: ' . $c->getFileName() . PHP_EOL;
echo 'Parent: ' . $c->getParentClass()->getName() . PHP_EOL;