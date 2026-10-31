<?php

use Espo\Core\Utils\Config\ConfigWriter;

/**
 * Removes the Countdown entries from the navigation tab list again.
 * Groups that end up empty are dropped. Never fails the uninstall.
 */
class AfterUninstall
{
    private const SCOPE_LIST = ['CountdownDashboard', 'CountdownEntry'];

    public function run($container): void
    {
        try {
            $this->removeTabs($container);
        }
        catch (\Throwable $e) {
            if (isset($GLOBALS['log'])) {
                $GLOBALS['log']->warning('Countdown: could not clean up the tab list. ' . $e->getMessage());
            }
        }
    }

    private function removeTabs($container): void
    {
        $config = $container->get('config');

        $tabList = $config->get('tabList');

        if (!is_array($tabList)) {
            return;
        }

        $changed = false;
        $result = [];

        foreach ($tabList as $item) {
            if (is_string($item)) {
                if (in_array($item, self::SCOPE_LIST, true)) {
                    $changed = true;

                    continue;
                }

                $result[] = $item;

                continue;
            }

            $isObject = is_object($item);
            $itemArray = $isObject ? get_object_vars($item) : (array) $item;

            if (isset($itemArray['itemList']) && is_array($itemArray['itemList'])) {
                $itemList = array_values(
                    array_filter(
                        $itemArray['itemList'],
                        function ($subItem) {
                            return !in_array($subItem, self::SCOPE_LIST, true);
                        }
                    )
                );

                if (count($itemList) !== count($itemArray['itemList'])) {
                    $changed = true;
                }

                if (!$itemList && ($itemArray['type'] ?? null) === 'group') {
                    continue;
                }

                $itemArray['itemList'] = $itemList;
                $item = $isObject ? (object) $itemArray : $itemArray;
            }

            $result[] = $item;
        }

        if (!$changed) {
            return;
        }

        if (class_exists(ConfigWriter::class)) {
            $configWriter = $container->get('injectableFactory')->create(ConfigWriter::class);

            $configWriter->set('tabList', $result);
            $configWriter->save();

            return;
        }

        $config->set('tabList', $result);
        $config->save();
    }
}
