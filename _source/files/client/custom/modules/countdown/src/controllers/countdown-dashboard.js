/**
 * Controller behind the #CountdownDashboard route. The scope is entity-less,
 * so this only has to hand over to the dashboard view.
 */
define('countdown:controllers/countdown-dashboard', ['controller'], function (Controller) {

    return class extends Controller {

        checkAccess() {
            return true;
        }

        actionIndex() {
            this.main('countdown:views/dashboard/index');
        }
    };
});
