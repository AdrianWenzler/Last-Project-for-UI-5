sap.ui.define([
"sap/ui/core/mvc/Controller"
], function(Controller) {
"use strict";

return Controller.extend("myui5app.controller.Filter", {
onInit: function() {
// optional: Initialisierungen
},

onApplyFilter: function() {
  var oView = this.getView();
  var oDialog = oView.byId("filterDialog");

  // Beispiel: Filterwerte lesen
  var sCategory = oView.byId("filterCategory").getValue();
  var sPriceFrom = oView.byId("filterPriceFrom").getValue();
  var sPriceTo = oView.byId("filterPriceTo").getValue();

  // Übergabe an Main-View: per EventBus, CustomEvent oder direkt über Model
  // Einfacher Weg: setze die Werte in das View-Model der Main-View (Parent)
  var oParentView = this.getView().getParent(); // das ist die Main-View, wenn addDependent verwendet wurde
  if (oParentView) {
    var oModel = oParentView.getModel(); // Default-Model
    if (oModel) {
      oModel.setProperty("/filter/category", sCategory);
      oModel.setProperty("/filter/priceFrom", sPriceFrom);
      oModel.setProperty("/filter/priceTo", sPriceTo);
    }
  }

  // Dialog schließen
  if (oDialog) {
    oDialog.close();
  }
},

onCancelFilter: function() {
  var oDialog = this.getView().byId("filterDialog");
  if (oDialog) {
    oDialog.close();
  }
}
});
});