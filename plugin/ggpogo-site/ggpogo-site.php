<?php
/**
 * Plugin Name: GGPoGo Site
 * Description: Garden Grove PoGo "park day" design: header, phone tab bar, page layout, Home page and site styles. Deactivate to return to the previous look.
 * Version: 3.3.0
 * Author: Garden Grove PoGo
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

define( 'GGPOGO_VERSION', '3.3.0' );
define( 'GGPOGO_PREVIEW_ONLY', false ); // true: only signed-in admins see the new design.
define( 'GGPOGO_DISCORD', 'https://discord.gg/xk6AgkMgtv' );
define( 'GGPOGO_CAMPFIRE', 'https://campfire.onelink.me/eBr8?af_dp=campfire://&af_force_deeplink=true&deep_link_sub1=cj1jbHVicyZjPTM3NzgzYzEyLWYzNWYtNDg4Yy04ZmQxLTM2ZWEyYjJlNGE0ZCZpPXRydWU=' );

function ggpogo_on() {
	if ( is_admin() ) {
		return false;
	}
	if ( GGPOGO_PREVIEW_ONLY ) {
		return current_user_can( 'manage_options' );
	}
	return true;
}

// The old Additional CSS stays saved in the Customizer; it is just not printed while this design is on.
add_filter( 'wp_get_custom_css', function ( $css ) {
	return ggpogo_on() ? '' : $css;
} );

add_action( 'wp_enqueue_scripts', function () {
	if ( ! ggpogo_on() ) {
		return;
	}
	$url = plugin_dir_url( __FILE__ ) . 'assets/';
	wp_enqueue_style( 'ggpogo-fonts', 'https://fonts.googleapis.com/css2?family=Fredoka:wght@400;500;600;700&family=Nunito:wght@400;600;700;800&family=Caveat:wght@500;600;700&display=swap', array(), null );
	wp_enqueue_style( 'ggpogo-base', $url . 'base.css', array(), GGPOGO_VERSION );
	wp_enqueue_style( 'ggpogo-site', $url . 'site.css', array( 'ggpogo-base' ), GGPOGO_VERSION );
	wp_enqueue_script( 'ggpogo-site', $url . 'site.js', array(), GGPOGO_VERSION, true );
}, 100 );

add_filter( 'body_class', function ( $classes ) {
	if ( ggpogo_on() ) {
		$classes[] = 'gg3';
	}
	return $classes;
} );

function ggpogo_nav_items() {
	return array(
		'home'   => array( 'Home', home_url( '/' ), 'M3 11l9-8 9 8M5 10v10h14V10' ),
		'events' => array( 'Events', home_url( '/events/' ), 'M5 5h14v15H5zM5 10h14M9 3v4M15 3v4' ),
		'map'    => array( 'Map', home_url( '/map/' ), 'M12 21s7-6 7-11a7 7 0 10-14 0c0 5 7 11 7 11zM12 8v4M10 10h4' ),
		'tools'  => array( 'Tools', home_url( '/event-tools/' ), 'M4 8h16v12H4zM9 8V5h6v3M4 13h16' ),
		'more'   => array( 'More', home_url( '/resources/' ), 'M5 12h.01M12 12h.01M19 12h.01' ),
	);
}

function ggpogo_current() {
	if ( is_front_page() ) {
		return 'home';
	}
	if ( is_page( 'events' ) ) {
		return 'events';
	}
	if ( is_page( 'map' ) ) {
		return 'map';
	}
	if ( is_page( 'event-tools' ) ) {
		return 'tools';
	}
	return 'more';
}

function ggpogo_nav( $class ) {
	$current = ggpogo_current();
	echo '<nav class="' . esc_attr( $class ) . '" aria-label="Main">';
	foreach ( ggpogo_nav_items() as $key => $item ) {
		$on = $key === $current ? ' aria-current="page"' : '';
		echo '<a href="' . esc_url( $item[1] ) . '"' . $on . '><svg viewBox="0 0 24 24" aria-hidden="true"><path d="' . esc_attr( $item[2] ) . '"/></svg><span>' . esc_html( $item[0] ) . '</span></a>';
	}
	echo '</nav>';
}

add_action( 'wp_body_open', function () {
	if ( ! ggpogo_on() ) {
		return;
	}
	echo '<header class="gg-top"><div class="gg-top-row">';
	echo '<a class="gg-brand" href="' . esc_url( home_url( '/' ) ) . '">';
	echo '<img src="' . esc_url( plugin_dir_url( __FILE__ ) . 'assets/logo.png' ) . '" width="62" height="44" alt="">';
	echo '<span><span>Garden Grove</span><strong>PoGo</strong></span></a>';
	ggpogo_nav( 'gg-nav' );
	echo '</div><div class="gg-scene">';
	readfile( plugin_dir_path( __FILE__ ) . 'templates/park.svg' );
	echo '<i class="gg-petal"></i><i class="gg-petal"></i><i class="gg-petal"></i><i class="gg-petal"></i></div></header>';
}, 5 );

add_action( 'wp_footer', function () {
	if ( ! ggpogo_on() ) {
		return;
	}
	echo '<footer class="gg-foot"><p>A volunteer community. Not affiliated with Niantic.</p><p>';
	$links = array(
		'Discord'   => GGPOGO_DISCORD,
		'Campfire'  => GGPOGO_CAMPFIRE,
		'Instagram' => 'https://www.instagram.com/gardengrovepogo',
		'Contact'   => home_url( '/contact/' ),
		'Privacy'   => home_url( '/privacy-policy/' ),
	);
	foreach ( $links as $label => $href ) {
		echo '<a href="' . esc_url( $href ) . '">' . esc_html( $label ) . '</a> ';
	}
	echo '</p></footer>';
	ggpogo_nav( 'gg-tabs' );
}, 5 );

// The old blue cover headers on Events and Resources become one plain intro line.
add_filter( 'render_block', function ( $html, $block ) {
	if ( ! ggpogo_on() || 'core/cover' !== $block['blockName'] ) {
		return $html;
	}
	$class = isset( $block['attrs']['className'] ) ? $block['attrs']['className'] : '';
	if ( false === strpos( $class, 'gg-page-header' ) ) {
		return $html;
	}
	if ( preg_match( '#<p[^>]*>(.*?)</p>#s', $html, $m ) ) {
		return '<p class="gg-intro">' . wp_kses_post( $m[1] ) . '</p>';
	}
	return '';
}, 10, 2 );

// One title style for every page, and the new Home.
add_filter( 'the_content', function ( $content ) {
	if ( ! ggpogo_on() || ! is_page() || ! in_the_loop() || ! is_main_query() ) {
		return $content;
	}
	if ( is_front_page() ) {
		ob_start();
		include plugin_dir_path( __FILE__ ) . 'templates/home.php';
		return ob_get_clean();
	}
	$titles = array( 'map' => 'Park map', 'resources' => 'Resources' );
	$slug   = get_post_field( 'post_name', get_the_ID() );
	$title  = isset( $titles[ $slug ] ) ? $titles[ $slug ] : get_the_title();
	$head   = '<h1 class="gg-title">' . esc_html( $title ) . '</h1>';
	if ( 'resources' === $slug ) {
		$content .= '<p class="gg-section-label">This site</p><div class="gg-res-group gg-site-links">';
		foreach ( array( 'about' => 'About', 'gallery' => 'Gallery', 'contact' => 'Contact', 'privacy-policy' => 'Privacy policy' ) as $path => $label ) {
			$content .= '<a class="gg-res-row" href="' . esc_url( home_url( '/' . $path . '/' ) ) . '">' . esc_html( $label ) . '</a>';
		}
		$content .= '</div>';
	}
	return $head . $content;
}, 20 );

/*
 * Event Tools: the plugin carries the new build, and the page block in
 * WordPress still holds the old one (v2.40.0). Settings > Event Tools version
 * picks which one everybody gets, so going back is one tap from a phone.
 * Signed-in admins can also look at either with ?look=new or ?look=old.
 */
function ggpogo_new_event_tools() {
	if ( isset( $_GET['look'] ) && current_user_can( 'manage_options' ) ) {
		if ( 'new' === $_GET['look'] ) { return true; }
		if ( 'old' === $_GET['look'] ) { return false; }
	}
	return 'new' === get_option( 'ggpogo_event_tools', 'old' );
}

add_filter( 'the_content', function ( $content ) {
	if ( ! is_page( 149 ) || ! is_main_query() || ! ggpogo_new_event_tools() ) {
		return $content;
	}
	$file = __DIR__ . '/preview/event-tools.php';
	if ( ! is_readable( $file ) ) {
		return $content;
	}
	$app = file_get_contents( $file );
	return '<h1 class="gg-title">Event Tools</h1>' . substr( $app, strpos( $app, "\n" ) + 1 );
}, 99 );

add_action( 'admin_menu', function () {
	add_options_page( 'Event Tools version', 'Event Tools version', 'manage_options', 'ggpogo-event-tools', 'ggpogo_event_tools_page' );
} );

function ggpogo_event_tools_page() {
	if ( ! current_user_can( 'manage_options' ) ) { return; }
	$saved = false;
	if ( isset( $_POST['ggpogo_version'] ) ) {
		check_admin_referer( 'ggpogo_event_tools' );
		update_option( 'ggpogo_event_tools', 'new' === $_POST['ggpogo_version'] ? 'new' : 'old' );
		if ( function_exists( 'sg_cachepress_purge_cache' ) ) { sg_cachepress_purge_cache(); }
		$saved = true;
	}
	$new = 'new' === get_option( 'ggpogo_event_tools', 'old' );
	?>
	<div class="wrap">
		<h1>Event Tools version</h1>
		<?php if ( $saved ) : ?><div class="notice notice-success"><p>Switched. Everyone gets it the next time they open or refresh Event Tools.</p></div><?php endif; ?>
		<p style="font-size:16px">Everyone is on the <strong><?php echo $new ? 'new' : 'old'; ?></strong> version.</p>
		<form method="post">
			<?php wp_nonce_field( 'ggpogo_event_tools' ); ?>
			<button class="button button-primary button-hero" name="ggpogo_version" value="<?php echo $new ? 'old' : 'new'; ?>">
				<?php echo $new ? 'Go back to the old version' : 'Switch everyone to the new version'; ?>
			</button>
		</form>
		<p>Both versions use the same data. A live Code Drop, Giveaway, Gacha or check-in keeps running when you switch.</p>
	</div>
	<?php
}
