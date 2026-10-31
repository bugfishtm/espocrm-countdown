<?php

use Espo\Core\Utils\Config\ConfigWriter;

/**
 * Adds a "Countdown" group to the navigation tab list, so the extension is
 * reachable right after installation. Never fails the installation.
 */
class AfterInstall
{
    private const SCOPE_LIST = ['CountdownDashboard', 'CountdownEntry'];

    public function run($container): void
    {
        try {
            $this->addTabs($container);
        }
        catch (\Throwable $e) {
            if (isset($GLOBALS['log'])) {
                $GLOBALS['log']->warning('Countdown: could not update the tab list. ' . $e->getMessage());
            }
        }
    }

    private function addTabs($container): void
    {
        $config = $container->get('config');

        $tabList = $config->get('tabList');

        if (!is_array($tabList)) {
            $tabList = [];
        }

        $missing = array_values(array_diff(self::SCOPE_LIST, $this->getPresentScopeList($tabList)));

        if (!$missing) {
            return;
        }

        $tabList[] = [
            'type' => 'group',
            'id' => 'countdown' . substr(md5(uniqid('countdown', true)), 0, 8),
            'text' => 'Countdown',
            'iconClass' => 'fas fa-hourglass-half',
            'itemList' => $missing,
        ];

        $this->saveTabList($container, $config, $tabList);
    }

    /**
     * Collects every scope name already in the tab list, including the ones
     * nested inside groups. Items may be strings, arrays or objects.
     *
     * @return string[]
     */
    private function getPresentScopeList(array $tabList): array
    {
        $list = [];

        foreach ($tabList as $item) {
            if (is_string($item)) {
                $list[] = $item;

                continue;
            }

            $itemArray = is_object($item) ? get_object_vars($item) : (array) $item;

            if (!isset($itemArray['itemList']) || !is_array($itemArray['itemList'])) {
                continue;
            }

            foreach ($itemArray['itemList'] as $subItem) {
                if (is_string($subItem)) {
                    $list[] = $subItem;
                }
            }
        }

        return $list;
    }

    private function saveTabList($container, $config, array $tabList): void
    {
        if (class_exists(ConfigWriter::class)) {
            $configWriter = $container->get('injectableFactory')->create(ConfigWriter::class);

            $configWriter->set('tabList', $tabList);
            $configWriter->save();

            return;
        }

        $config->set('tabList', $tabList);
        $config->save();
    }
}
