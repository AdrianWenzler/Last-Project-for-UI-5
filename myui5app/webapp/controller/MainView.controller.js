sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageToast",
    "sap/ui/core/mvc/XMLView"

],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (Controller, JSONModel, MessageToast, XMLView) {
        "use strict";

        return Controller.extend("myui5app.controller.MainView", {
            onInit: function() {
  // Default JSON-Model mit products-Array
  var oModel = new JSONModel({ products: [] });
  this.getView().setModel(oModel);

  // Alle Produkte initial laden
  this._loadProducts();
},
onOpenFilter: function() {
  var that = this;
  if (!this._oFilterViewPromise) {
    // lade die Filter-View einmal asynchron
    this._oFilterViewPromise = XMLView.create({
      viewName: "myui5app.view.Filter" // Namespace + Name deiner Filter-View
    }).then(function(oFilterView) {
      // Wichtig: als dependent hinzufügen, damit Modelle/Styling vererbt werden
      that.getView().addDependent(oFilterView);
      return oFilterView;
    });
  }
  // wenn geladen, Dialog öffnen
  this._oFilterViewPromise.then(function(oFilterView) {
    var oDialog = oFilterView.byId("filterDialog");
    if (oDialog) {
      oDialog.open();
    } else {
      MessageToast.show("Filter-Dialog nicht gefunden.");
    }
  }).catch(function(err){
    console.error(err);
    MessageToast.show("Fehler beim Öffnen des Filters.");
  });
},

// Lädt alle Produkte
_loadProducts: function() {
  var that = this;
  var sUrl = "https://services.odata.org/V4/Northwind/Northwind.svc/Products?$format=json";

  fetch(sUrl)
    .then(function(response) {
      if (!response.ok) { throw new Error("HTTP " + response.status); }
      return response.json();
    })
    .then(function(data) {
      that.getView().getModel().setProperty("/products", data.value || []);
    })
    .catch(function(err) {
      MessageToast.show("Fehler beim Laden der Produkte: " + err.message);
      console.error(err);
    });
},

// Wird ausgeführt, wenn im SearchField gesucht wird (Enter oder Lupe)
onSearch: function(oEvent) {
  var sQuery = oEvent.getParameter("query"); // Search-Event liefert 'query'
  if (!sQuery || sQuery.trim() === "") {
    // Leere Suche -> alle Produkte anzeigen
    this._loadProducts();
    return;
  }

  var sTerm = sQuery.trim().toLowerCase();

  // OData $filter mit contains + tolower für case-insensitive Suche
  var sFilterExpr = "contains(tolower(ProductName),'" + sTerm.replace(/'/g, "''") + "')";
  var sUrl = "https://services.odata.org/V4/Northwind/Northwind.svc/Products?$filter=" + encodeURIComponent(sFilterExpr) + "&$format=json";

  var that = this;
  fetch(sUrl)
    .then(function(response) {
      if (!response.ok) { throw new Error("HTTP " + response.status); }
      return response.json();
    })
    .then(function(data) {
      // Setze nur die gefilterten Produkte ins Model
      that.getView().getModel().setProperty("/products", data.value || []);
    })
    .catch(function(err) {
      MessageToast.show("Fehler bei der Suche: " + err.message);
      console.error(err);
    });
},
onOpenProduct: function (oEvent) {
  var oSource = oEvent.getSource();
  var oCtx = oSource.getBindingContext && oSource.getBindingContext();

  // Falls das Control selbst keinen Context hat, die Elternkette durchsuchen
  if (!oCtx) {
      var oParent = oSource.getParent();
      while (oParent) {
          if (oParent.getBindingContext && oParent.getBindingContext()) {
              oCtx = oParent.getBindingContext();
              break;
          }
          oParent = oParent.getParent();
      }
  }

  if (!oCtx) {
      MessageToast.show("Produktdaten nicht gefunden.");
      return;
  }

  var sProductId = oCtx.getProperty("ProductID") || "";
  var sUrl = "productDetail.html?productId=" + encodeURIComponent(sProductId);

  // In neuem Tab öffnen
  try {
      window.open(sUrl, "_blank");
  } catch (e) {
      console.error(e);
      MessageToast.show("Konnte die Seite nicht öffnen.");
  }
}
});
});