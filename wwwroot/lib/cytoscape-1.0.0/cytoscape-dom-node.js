(function webpackUniversalModuleDefinition(root, factory) {
	if(typeof exports === 'object' && typeof module === 'object')
		module.exports = factory();
	else if(typeof define === 'function' && define.amd)
		define([], factory);
	else if(typeof exports === 'object')
		exports["CytoscapeDomNode"] = factory();
	else
		root["CytoscapeDomNode"] = factory();
})(this, () => {
return /******/ (() => { // webpackBootstrap
/******/ 	var __webpack_modules__ = ({

/***/ 44:
/***/ ((module) => {

class CytoscapeDomNode {
    constructor (cy, params = {}) {
        this._cy       = cy;
        this._params   = params;
        this._node_dom = {};

        let cy_container = cy.container();

        if (params.dom_container) {
            this._nodes_dom_container = params.dom_container;
        } else {
            let nodes_dom_container = document.createElement("div");
            nodes_dom_container.style.position = 'absolute';
            nodes_dom_container.style.zIndex = 10;

            let cy_canvas = cy_container.querySelector("canvas");
            cy_canvas.parentNode.appendChild(nodes_dom_container);

            this._nodes_dom_container = nodes_dom_container;
        }

        this._resize_observer = new ResizeObserver((entries) => {
            for (let e of entries) {
                let node_div = e.target;
                let id = node_div.__cy_id;
                let n  = cy.getElementById(id);
                n.style({'width': node_div.offsetWidth, 'height': node_div.offsetHeight, shape: 'rectangle'});
            }
        });

        cy.on('add', 'node', (ev) => {
            this._add_node(ev.target);
        });

        for (let n of cy.nodes())
            this._add_node(n);

        cy.on("pan zoom", (ev) => {
            let pan  = cy.pan();
            let zoom = cy.zoom();

            let transform = "translate(" + pan.x + "px," + pan.y + "px) scale(" + zoom + ")";
            this._nodes_dom_container.style.msTransform = transform;
            this._nodes_dom_container.style.transform = transform;
        });

        cy.on('position bounds', 'node', (ev) => {
            let cy_node = ev.target;
            let id      = cy_node.id();

            if (!this._node_dom[id])
                return;

            let dom = this._node_dom[id];

            let style_transform = `translate(-50%, -50%) translate(${cy_node.position('x').toFixed(2)}px, ${cy_node.position('y').toFixed(2)}px)`;
            dom.style.webkitTransform = style_transform;
            dom.style.msTransform     = style_transform;
            dom.style.transform       = style_transform;

            dom.style.display = 'inline';
            dom.style.position = 'absolute';
            dom.style['z-index'] = 10;
        });
    }

    _add_node (n) {
        let data = n.data();

        if (!data.dom)
            return;

        if (data.skip_node_append !== true) {
            this._nodes_dom_container.appendChild(data.dom);
        }
        data.dom.__cy_id = n.id();

        this._node_dom[n.id()] = data.dom;

        this._resize_observer.observe(data.dom);
    }

    node_dom (id) {
        return this._node_dom[id];
    }
}


function register (cy) {
    if (!cy)
        return;

    cy('core', 'domNode', function (params, opts) {
        return new CytoscapeDomNode(this, params, opts);
    });
}


if (typeof(cytoscape) !== 'undefined') {
    register(cytoscape);
}


module.exports = register;


/***/ })

/******/ 	});
/************************************************************************/
/******/ 	// The module cache
/******/ 	var __webpack_module_cache__ = {};
/******/ 	
/******/ 	// The require function
/******/ 	function __webpack_require__(moduleId) {
/******/ 		// Check if module is in cache
/******/ 		var cachedModule = __webpack_module_cache__[moduleId];
/******/ 		if (cachedModule !== undefined) {
/******/ 			return cachedModule.exports;
/******/ 		}
/******/ 		// Create a new module (and put it into the cache)
/******/ 		var module = __webpack_module_cache__[moduleId] = {
/******/ 			// no module.id needed
/******/ 			// no module.loaded needed
/******/ 			exports: {}
/******/ 		};
/******/ 	
/******/ 		// Execute the module function
/******/ 		__webpack_modules__[moduleId](module, module.exports, __webpack_require__);
/******/ 	
/******/ 		// Return the exports of the module
/******/ 		return module.exports;
/******/ 	}
/******/ 	
/************************************************************************/
/******/ 	
/******/ 	// startup
/******/ 	// Load entry module and return exports
/******/ 	// This entry module is referenced by other modules so it can't be inlined
/******/ 	var __webpack_exports__ = __webpack_require__(44);
/******/ 	
/******/ 	return __webpack_exports__;
/******/ })()
;
});