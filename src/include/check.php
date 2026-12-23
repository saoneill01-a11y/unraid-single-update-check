<?php
/* Single Update Check: checks a single container's image for an update. */
ob_start(); // keep stray PHP notices from Unraid's code out of the JSON reply
$docroot = $docroot ?? ($_SERVER['DOCUMENT_ROOT'] ?: '/usr/local/emhttp');
require_once "$docroot/plugins/dynamix.docker.manager/include/DockerClient.php";
require_once "$docroot/webGui/include/Wrappers.php";

function reply($data) {
  ob_end_clean();
  header('Content-Type: application/json');
  exit(json_encode($data));
}

// Unraid verifies its CSRF token on POST requests only.
if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
  http_response_code(405);
  reply(['error' => 'POST required']);
}

$name = $_POST['container'] ?? '';
$containers = (new DockerClient())->getDockerContainers();
$target = null;
foreach ($containers as $ct) {
  if ($ct['Name'] === $name) {$target = $ct; break;}
}
if (!$target) reply(['error' => 'Container not found']);

// Checking while offline would replace the last known status with "not available".
if (function_exists('check_network_connectivity') && !check_network_connectivity()) {
  reply(['error' => 'No network connection']);
}

// Unraid reads the status file, contacts the registry, then writes the file back.
// Take turns, so two checks at once can't overwrite each other's result.
$lock = fopen('/tmp/single.update.check.lock', 'c');
if ($lock) flock($lock, LOCK_EX);

$image = $target['Image'];
$updater = new DockerUpdate();
$updater->reloadUpdateStatus($image);
$current = $updater->getUpdateStatus($image); // true, false, or null when unknown

// The Docker page shows a cached copy of the status, so refresh that as well.
$info = DockerUtil::loadJSON($dockerManPaths['webui-info']);
foreach ($containers as $ct) {
  if ($ct['Image'] === $image && isset($info[$ct['Name']])) {
    $info[$ct['Name']]['updated'] = var_export($current, true);
  }
}
DockerUtil::saveJSON($dockerManPaths['webui-info'], $info);
if ($lock) fclose($lock);

reply([
  'status'  => $current === null ? 'unknown' : ($current ? 'current' : 'update'),
  // Unraid 7 only shows update status for containers it created itself.
  'managed' => !array_key_exists('Manager', $target) || $target['Manager'] === 'dockerman',
]);
