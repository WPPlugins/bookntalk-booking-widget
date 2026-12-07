/**
 * Editor side of the "BooknTalk Booking" block. Plain JavaScript on WordPress's globals, no build step.
 * The block is dynamic: PHP renders it (BooknTalk_Widget::render), the same markup as the shortcode.
 */
( function ( blocks, element, components, blockEditor, i18n, apiFetch ) {
	var el = element.createElement;
	var __ = i18n.__;
	var InspectorControls = blockEditor.InspectorControls;
	var useBlockProps = blockEditor.useBlockProps;
	var PanelBody = components.PanelBody;
	var TextControl = components.TextControl;
	var SelectControl = components.SelectControl;
	var ToggleControl = components.ToggleControl;
	var Placeholder = components.Placeholder;
	var ColorPalette = components.ColorPalette;
	var Button = components.Button;
	var Spinner = components.Spinner;
	var Notice = components.Notice;
	var useState = element.useState;
	var useEffect = element.useEffect;
	var LINK = '__link';
	var settings = window.bookntalkBlock || { origin: 'https://bookntalk.com', username: '' };

	/** Mirrors BooknTalk_Widget::resolve_event, so the preview shows what the page will. */
	function resolve( event ) {
		event = ( event || '' ).trim();
		if ( event === LINK ) return null;
		if ( ! event ) return null;
		var m = event.match( /^https?:\/\/[^/]+\/([^/?#]+)\/e\/([^/?#]+)\/?(?:[?#].*)?$/i );
		if ( m ) return { tenant: m[ 1 ].toLowerCase(), event: m[ 2 ].toLowerCase() };
		if ( ! settings.username ) return null;
		return { tenant: settings.username, event: event.toLowerCase() };
	}


	/**
	 * The user's events, fetched once per editor session through the plugin's REST route (which caches them).
	 * Shared by every block on the page, so ten blocks do not make ten requests.
	 */
	var eventsRequest = null;
	function loadEvents( force ) {
		if ( ! eventsRequest || force ) {
			eventsRequest = apiFetch( { path: '/bookntalk/v1/events' } );
		}
		return eventsRequest;
	}

	function useEvents() {
		var state = useState( { status: settings.username ? 'loading' : 'nouser', events: [], message: '' } );
		var value = state[ 0 ];
		var setValue = state[ 1 ];
		var reload = function ( force ) {
			if ( ! settings.username ) {
				setValue( { status: 'nouser', events: [], message: '' } );
				return;
			}
			setValue( { status: 'loading', events: [], message: '' } );
			loadEvents( force ).then(
				function ( res ) {
					setValue( { status: 'ready', events: ( res && res.events ) || [], message: '' } );
				},
				function ( err ) {
					var nouser = err && ( err.code === 'bookntalk_unknown_user' || err.code === 'bookntalk_no_username' );
					setValue( { status: nouser ? 'nouser' : 'error', events: [], message: ( err && err.message ) || '' } );
				}
			);
		};
		useEffect( function () {
			reload( false );
		}, [] );
		return { state: value, reload: reload };
	}

	/** One-time setup inside the block: saves the username to Settings › BooknTalk through the core settings API. */
	function UsernameSetup( props ) {
		var draft = useState( settings.username || '' );
		var saving = useState( false );
		var error = useState( '' );
		var save = function () {
			var raw = draft[ 0 ].trim();
			var m = raw.match( /^https?:\/\/[^/]+\/([^/?#]+)/i );
			var name = ( m ? m[ 1 ] : raw ).toLowerCase();
			if ( ! name ) return;
			saving[ 1 ]( true );
			error[ 1 ]( '' );
			apiFetch( { path: '/wp/v2/settings', method: 'POST', data: { bookntalk_username: name } } ).then(
				function ( res ) {
					settings.username = ( res && res.bookntalk_username ) || name;
					saving[ 1 ]( false );
					props.onSaved();
				},
				function () {
					saving[ 1 ]( false );
					error[ 1 ]( __( 'Only administrators can save this. Ask one to set it under Settings › BooknTalk.', 'bookntalk-booking-widget' ) );
				}
			);
		};
		return el(
			'div',
			{ className: 'bookntalk-setup' },
			props.message && el( Notice, { status: 'warning', isDismissible: false }, props.message ),
			el( TextControl, {
				label: __( 'Your BooknTalk username', 'bookntalk-booking-widget' ),
				help: __( 'The part of your booking page address after bookntalk.com/. You can paste the address too.', 'bookntalk-booking-widget' ),
				value: draft[ 0 ],
				onChange: draft[ 1 ],
				__nextHasNoMarginBottom: true,
			} ),
			el( Button, { variant: 'primary', isBusy: saving[ 0 ], disabled: saving[ 0 ], onClick: save }, __( 'Show my events', 'bookntalk-booking-widget' ) ),
			error[ 0 ] && el( 'p', { className: 'bookntalk-setup-error' }, error[ 0 ] )
		);
	}

	/**
	 * The event choice: a list of the user's events, with "another event" for a pasted link (someone else's
	 * event, or a private one that is not listed).
	 */
	function EventPicker( props ) {
		var a = props.attributes;
		var set = props.setAttributes;
		var ev = props.events;
		var linkMode = useState( false );

		if ( ev.state.status === 'loading' ) {
			return el( 'div', { className: 'bookntalk-loading' }, el( Spinner ), __( 'Loading your events…', 'bookntalk-booking-widget' ) );
		}
		if ( ev.state.status === 'nouser' ) {
			return el( UsernameSetup, {
				message: ev.state.message,
				onSaved: function () {
					ev.reload( true );
				},
			} );
		}

		var listed = ev.state.events;
		var isListed = listed.some( function ( e ) {
			return e.slug === a.event;
		} );
		var showLink = linkMode[ 0 ] || ( a.event && ! isListed ) || ev.state.status === 'error' || listed.length === 0;

		var options = [ { label: __( 'Choose an event…', 'bookntalk-booking-widget' ), value: '' } ]
			.concat(
				listed.map( function ( e ) {
					return { label: e.minutes ? e.title + ' (' + e.minutes + ' min)' : e.title, value: e.slug };
				} )
			)
			.concat( [ { label: __( 'Another event (paste its link)…', 'bookntalk-booking-widget' ), value: LINK } ] );

		return el(
			'div',
			{ className: 'bookntalk-picker' },
			ev.state.status === 'error' && el( Notice, { status: 'warning', isDismissible: false }, ev.state.message ),
			listed.length > 0 &&
				el( SelectControl, {
					label: __( 'Event', 'bookntalk-booking-widget' ),
					value: showLink ? LINK : a.event,
					options: options,
					onChange: function ( v ) {
						if ( v === LINK ) {
							linkMode[ 1 ]( true );
							set( { event: '' } );
						} else {
							linkMode[ 1 ]( false );
							set( { event: v } );
						}
					},
					__nextHasNoMarginBottom: true,
				} ),
			ev.state.status === 'ready' &&
				listed.length === 0 &&
				el( 'p', null, __( 'Your BooknTalk account has no public events yet. Create one in BooknTalk, or paste the link of a private event.', 'bookntalk-booking-widget' ) ),
			showLink &&
				el( TextControl, {
					label: listed.length > 0 ? __( 'Event link', 'bookntalk-booking-widget' ) : __( 'Event', 'bookntalk-booking-widget' ),
					placeholder: 'https://bookntalk.com/yourname/e/intro-call',
					value: a.event,
					onChange: function ( v ) {
						set( { event: v } );
					},
					__nextHasNoMarginBottom: true,
				} )
		);
	}

	function preview( attributes, target, picker ) {
		if ( ! target ) {
			return el(
				Placeholder,
				{
					icon: 'calendar-alt',
					label: __( 'BooknTalk Booking', 'bookntalk-booking-widget' ),
					instructions: __( 'Pick the event visitors will book.', 'bookntalk-booking-widget' ),
				},
				picker
			);
		}
		var label = attributes.label || __( 'Book a call', 'bookntalk-booking-widget' );
		if ( attributes.type === 'floating' ) {
			return el(
				'div',
				{ className: 'bookntalk-editor-trigger' },
				el( 'span', { className: 'bookntalk-editor-floating', style: { background: attributes.color || '#2c3930' } }, label ),
				el( 'p', null, __( 'Shown in the bottom-right corner of the page. A click opens the calendar on top.', 'bookntalk-booking-widget' ) )
			);
		}
		if ( attributes.type === 'popup' ) {
			return el(
				'div',
				{ className: 'bookntalk-editor-trigger' },
				el( 'span', { className: 'wp-element-button' }, label ),
				el( 'p', null, __( 'A click opens the calendar on top of the page.', 'bookntalk-booking-widget' ) )
			);
		}
		var src =
			settings.origin + '/' + encodeURIComponent( target.tenant ) + '/embed/' + encodeURIComponent( target.event ) +
			( attributes.size === 'compact' ? '?size=compact' : '' );
		return el( 'iframe', {
			src: src,
			title: __( 'Booking preview', 'bookntalk-booking-widget' ),
			style: { width: '100%', height: '560px', border: 0, display: 'block', pointerEvents: 'none' },
		} );
	}

	blocks.registerBlockType( 'bookntalk/booking-widget', {
		edit: function ( props ) {
			var a = props.attributes;
			var set = props.setAttributes;
			var target = resolve( a.event );
			var events = useEvents();

			var panel = el(
				PanelBody,
				{ title: __( 'Booking', 'bookntalk-booking-widget' ), initialOpen: true },
				el( EventPicker, { attributes: a, setAttributes: set, events: events } ),
				el( SelectControl, {
					label: __( 'Show as', 'bookntalk-booking-widget' ),
					value: a.type,
					options: [
						{ label: __( 'Inline calendar', 'bookntalk-booking-widget' ), value: 'inline' },
						{ label: __( 'Floating button', 'bookntalk-booking-widget' ), value: 'floating' },
						{ label: __( 'Button that opens a popup', 'bookntalk-booking-widget' ), value: 'popup' },
					],
					onChange: function ( v ) {
						set( { type: v } );
					},
				} ),
				a.type === 'inline' &&
					el( ToggleControl, {
						label: __( 'Compact (for sidebars)', 'bookntalk-booking-widget' ),
						checked: a.size === 'compact',
						onChange: function ( on ) {
							set( { size: on ? 'compact' : 'standard' } );
						},
					} ),
				a.type !== 'inline' &&
					el( TextControl, {
						label: __( 'Button text', 'bookntalk-booking-widget' ),
						placeholder: __( 'Book a call', 'bookntalk-booking-widget' ),
						value: a.label,
						onChange: function ( v ) {
							set( { label: v } );
						},
					} ),
				a.type === 'floating' &&
					el(
						'div',
						null,
						el( 'p', null, __( 'Button colour', 'bookntalk-booking-widget' ) ),
						el( ColorPalette, {
							value: a.color,
							onChange: function ( v ) {
								set( { color: v || '' } );
							},
						} )
					),
				el( SelectControl, {
					label: __( '“Booking by BooknTalk” line', 'bookntalk-booking-widget' ),
					value: a.branding,
					options: [
						{ label: __( 'Site default (Settings › BooknTalk)', 'bookntalk-booking-widget' ), value: '' },
						{ label: __( 'Show', 'bookntalk-booking-widget' ), value: 'on' },
						{ label: __( 'Hide', 'bookntalk-booking-widget' ), value: 'off' },
					],
					onChange: function ( v ) {
						set( { branding: v } );
					},
				} )
			);

			return el(
				'div',
				useBlockProps(),
				el( InspectorControls, null, panel ),
				preview( a, target, el( EventPicker, { attributes: a, setAttributes: set, events: events } ) )
			);
		},
		save: function () {
			return null;
		},
	} );
} )( window.wp.blocks, window.wp.element, window.wp.components, window.wp.blockEditor, window.wp.i18n, window.wp.apiFetch );
