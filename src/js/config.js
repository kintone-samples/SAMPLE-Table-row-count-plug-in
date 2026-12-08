/*
MIT License
Copyright (c) 2018-2026 Cybozu
https://github.com/kintone/SAMPLE-Table-row-count-plug-in/blob/master/LICENSE
*/

(function(PLUGIN_ID) {
  'use strict';

  // Get configuration settings
  const CONF = kintone.plugin.app.getConfig(PLUGIN_ID);

  function addOption(select, value, text) {
    const option = document.createElement('option');
    option.value = value;
    option.textContent = text;
    select.appendChild(option);
  }

  async function setDropDown() {
    try {
      // Retrieve field and layout information
      const [fields, layout] = await Promise.all([
        kintone.app.getFormFields(),
        kintone.app.getFormLayout()
      ]);

      const tableDropDown = document.getElementById('select-table-field');
      const numberDropDown = document.getElementById('select-number-field');

      // Add fields in form layout order
      function addFields(layoutItems) {
        for (const item of layoutItems) {
          switch (item.type) {
            case 'SUBTABLE':
              addOption(tableDropDown, item.code, item.label);
              break;
            case 'ROW':
              for (const layoutField of item.fields) {
                const field = fields[layoutField.code];
                if (field && field.type === 'NUMBER' &&
                    typeof field.lookup === 'undefined') {
                  addOption(numberDropDown, field.code, field.label);
                }
              }
              break;
            case 'GROUP':
              addFields(item.layout);
              break;
            default:
              break;
          }
        }
      }

      addFields(layout);

      // Set default values
      if (CONF.table_row) {
        tableDropDown.value = CONF.table_row;
      }
      if (CONF.row_count) {
        numberDropDown.value = CONF.row_count;
      }
    } catch (error) {
      console.error(error);
      alert('Failed to retrieve fields information');
    }
  }

  function init() {
    const form = document.querySelector('.js-submit-settings');
    const cancelButton = document.querySelector('.js-cancel-button');
    const table = document.getElementById('select-table-field');
    const number = document.getElementById('select-number-field');

    // Set dropdown list
await setDropDown();

    // Set input values when 'Save' button is clicked
    form.addEventListener('submit', function(e) {
      e.preventDefault();

      const config = {
        table_row: table.value,
        row_count: number.value
      };

      kintone.plugin.app.setConfig(config, function() {
        alert('The plug-in settings have been saved. Please update the app!');
        window.location.href = '/k/admin/app/flow?app=' + kintone.app.getId();
      });
    });

    // Process when 'Cancel' is clicked
    cancelButton.addEventListener('click', function() {
      window.location.href = '/k/admin/app/' + kintone.app.getId() + '/plugin/';
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(kintone.$PLUGIN_ID);
