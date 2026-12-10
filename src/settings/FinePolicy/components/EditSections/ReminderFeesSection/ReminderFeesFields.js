import React from 'react';
import PropTypes from 'prop-types';
import { FieldArray } from 'react-final-form-arrays';
import { Field } from 'react-final-form';
import {
  FormattedMessage,
  useIntl,
} from 'react-intl';

import {
  RepeatableField,
  TextField,
  Select,
  Row,
  Col,
  Label,
} from '@folio/stripes/components';

import {
  timeUnits,
  noticeMethods,
  noticeMethodMap,
} from '../../../../../constants';

const isNoticeFormatNone = (fields, index) => fields.value?.[index]?.noticeFormat === noticeMethodMap.NONE;

// The column header is shared by all reminder fees, so the fields label is marked as required while at least one reminder needs one.
const isNoticeTemplateRequired = (fields) => !fields.value?.length ||
  fields.value.some(reminder => reminder?.noticeFormat !== noticeMethodMap.NONE);

const handleNoticeFormatChange = (change, field) => ({ target: { value } }) => {
  change(`${field}.noticeFormat`, value);

  if (value === noticeMethodMap.NONE) {
    // clear previously selected template
    change(`${field}.noticeTemplateId`, '');
  }
};

const ReminderFeesFields = props => {
  const { formatMessage } = useIntl();
  const {
    canAdd = true,
    canEdit = true,
    canDelete = true,
    noticeTemplates = [],
    blockTemplates = [],
    change,
  } = props;
  const sequenceLabel = formatMessage({ id: 'ui-circulation.settings.finePolicy.reminderFees.sequence' });
  const intervalLabel = formatMessage({ id: 'ui-circulation.settings.finePolicy.reminderFees.interval' });
  const frequencyLabel = formatMessage({ id: 'ui-circulation.settings.finePolicy.reminderFees.frequency' });
  const afterLabel = formatMessage({ id: 'ui-circulation.settings.finePolicy.reminderFees.after' });
  const feeLabel = formatMessage({ id: 'ui-circulation.settings.finePolicy.reminderFees.fee' });
  const noticeMethodLabel = formatMessage({ id: 'ui-circulation.settings.finePolicy.reminderFees.noticeMethod' });
  const noticeTemplateLabel = formatMessage({ id: 'ui-circulation.settings.finePolicy.reminderFees.noticeTemplate' });
  const blockTemplateLabel = formatMessage({ id: 'ui-circulation.settings.finePolicy.reminderFees.blockTemplate' });

  const noticeTemplateOptions = noticeTemplates.map(it => ({
    label: it.name,
    value: it.id,
  }));

  const blockTemplateOptions = blockTemplates.map(it => ({
    label: it.name,
    value: it.id,
  }));

  const timeUnitsOptions = timeUnits.map(({ label, value }) => ({
    label: formatMessage({ id: label }),
    value,
  }));

  const noticeMethodsOptions = noticeMethods.map(({ label, value }) => ({
    label: formatMessage({ id: label }),
    value,
  }));

  const renderHeadLabels = (fields) => (
    <Row>
      <Col sm={1}>
        <Label tagName="legend">
          {sequenceLabel}
        </Label>
      </Col>
      <Col sm={1}>
        <Label tagName="legend" required>
          {intervalLabel}
        </Label>
      </Col>
      <Col sm={1}>
        <Label tagName="legend" required>
          {frequencyLabel}
        </Label>
      </Col>
      <Col sm={2}>
        <Label tagName="legend">
          {afterLabel}
        </Label>
      </Col>
      <Col sm={1}>
        <Label tagName="legend" required>
          {feeLabel}
        </Label>
      </Col>
      <Col sm={2}>
        <Label tagName="legend" required>
          {noticeMethodLabel}
        </Label>
      </Col>
      <Col sm={2}>
        {/* Keep key to re-create the label when the asterisk changes */}
        <Label
          key={isNoticeTemplateRequired(fields) ? 'required' : 'optional'}
          tagName="legend"
          required={isNoticeTemplateRequired(fields)}
        >
          {noticeTemplateLabel}
        </Label>
      </Col>
      <Col sm={2}>
        <Label tagName="legend" required>
          {blockTemplateLabel}
        </Label>
      </Col>
    </Row>
  );

  const renderField = (field, index, fields) => (
    <Row>
      <Col sm={1}>
        {index + 1}
      </Col>
      <Col sm={1}>
        <Field
          aria-label={intervalLabel}
          name={`${field}.interval`}
          component={TextField}
          type="number"
          disabled={!canEdit}
        />
      </Col>
      <Col sm={1}>
        <Field
          aria-label={frequencyLabel}
          name={`${field}.timeUnitId`}
          component={Select}
          dataOptions={timeUnitsOptions}
          disabled={!canEdit}
        />
      </Col>
      <Col sm={2}>
        <FormattedMessage id={`ui-circulation.settings.finePolicy.reminderFees.${index ? 'previousReminder' : 'overdue'}`} />
      </Col>
      <Col sm={1}>
        <Field
          aria-label={feeLabel}
          name={`${field}.reminderFee`}
          component={TextField}
          type="number"
          disabled={!canEdit}
        />
      </Col>
      <Col sm={2}>
        <Field
          aria-label={noticeMethodLabel}
          name={`${field}.noticeFormat`}
          component={Select}
          dataOptions={[{ label: formatMessage({ id: 'ui-circulation.settings.finePolicy.reminderFees.selectNoticeMethod' }), value: '' }, ...noticeMethodsOptions]}
          onChange={handleNoticeFormatChange(change, field)}
          disabled={!canEdit}
        />
      </Col>
      <Col sm={2}>
        <Field
          aria-label={noticeTemplateLabel}
          name={`${field}.noticeTemplateId`}
          component={Select}
          dataOptions={[{ label: formatMessage({ id: 'ui-circulation.settings.finePolicy.reminderFees.selectNoticeTemplate' }), value: '' }, ...noticeTemplateOptions]}
          disabled={!canEdit || isNoticeFormatNone(fields, index)}
        />
      </Col>
      <Col sm={2}>
        <Field
          aria-label={blockTemplateLabel}
          name={`${field}.blockTemplateId`}
          component={Select}
          dataOptions={[{ label: formatMessage({ id: 'ui-circulation.settings.finePolicy.reminderFees.noBlock' }), value: '' }, ...blockTemplateOptions]}
          disabled
        />
      </Col>
    </Row>
  );

  return (
    <FieldArray name="reminderFeesPolicy.reminderSchedule">
      {({ fields }) => (
        <RepeatableField
          fields={fields}
          addLabel={<FormattedMessage id="ui-circulation.settings.finePolicy.reminderFees.add" />}
          onAdd={() => fields.push({
            interval: null,
            timeUnitId: 'day',
            reminderFee: null,
            noticeFormat: '',
            noticeTemplateId: '',
          })}
          headLabels={renderHeadLabels(fields)}
          renderField={renderField}
          canAdd={canAdd}
          canRemove={canDelete}
        />
      )}
    </FieldArray>
  );
};

ReminderFeesFields.propTypes = {
  canAdd: PropTypes.bool,
  canEdit: PropTypes.bool,
  canDelete: PropTypes.bool,
  change: PropTypes.func.isRequired,
  noticeTemplates: PropTypes.arrayOf(PropTypes.shape({
    id: PropTypes.string,
    name: PropTypes.string,
  })),
  blockTemplates: PropTypes.arrayOf(PropTypes.shape({
    id: PropTypes.string,
    name: PropTypes.string,
  })),
};

export default ReminderFeesFields;
