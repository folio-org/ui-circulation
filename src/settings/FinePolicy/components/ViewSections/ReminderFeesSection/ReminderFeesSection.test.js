import {
  render,
  screen,
} from '@folio/jest-config-stripes/testing-library/react';

import { MultiColumnList } from '@folio/stripes/components';

import { RESOURCE_STATUS } from '../../../../../constants';
import ReminderFeesSection, { generateFormatter } from './ReminderFeesSection';

const getCheckboxValue = jest.fn(() => null);

describe('ReminderFeesSection', () => {
  it('renders reminder fees section', () => {
    const policy = {
      reminderFeesPolicy: {
        reminderSchedule: [],
      },
    };

    const { getByTestId } = render(
      <ReminderFeesSection
        getCheckboxValue={getCheckboxValue}
        policy={policy}
        blockTemplates={[]}
        blockTemplatesStatus={RESOURCE_STATUS.LOADED}
        noticeTemplates={[]}
      />
    );

    expect(getByTestId('reminderFeesTestId')).toBeInTheDocument();
  });

  describe('block template column', () => {
    const policy = {
      reminderSchedule: [
        { blockTemplateId: 'block-template-1' },
        { blockTemplateId: '' },
        { blockTemplateId: 'deleted-template' },
      ],
    };
    const blockTemplates = [{ id: 'block-template-1', name: 'Block template 1' }];

    const renderSection = (blockTemplatesStatus) => render(
      <ReminderFeesSection
        getCheckboxValue={getCheckboxValue}
        policy={policy}
        blockTemplates={blockTemplatesStatus === RESOURCE_STATUS.LOADED ? blockTemplates : []}
        blockTemplatesStatus={blockTemplatesStatus}
        noticeTemplates={[]}
      />
    );

    beforeEach(() => {
      MultiColumnList.mockImplementation(({ contentData, formatter }) => (
        <ul>
          {contentData.map((item, rowIndex) => (
            <li key={rowIndex}>{formatter.blockTemplateId({ ...item, rowIndex })}</li>
          ))}
        </ul>
      ));
    });

    afterEach(() => {
      MultiColumnList.mockImplementation(() => <div />);
    });

    it('should show the saved template, "No block" and a deleted template', () => {
      renderSection(RESOURCE_STATUS.LOADED);

      const rows = screen.getAllByRole('listitem');

      expect(rows[0]).toHaveTextContent('Block template 1');
      expect(rows[1]).toHaveTextContent('ui-circulation.settings.finePolicy.reminderFees.noBlock');
      expect(rows[2]).toHaveTextContent('ui-circulation.settings.finePolicy.reminderFees.unknownBlockTemplate');
      expect(screen.queryByText('ui-circulation.settings.finePolicy.reminderFees.blockTemplatesLoadError')).not.toBeInTheDocument();
    });

    it('should leave saved templates empty, not "No block", while templates are loading', () => {
      renderSection(RESOURCE_STATUS.LOADING);

      const rows = screen.getAllByRole('listitem');

      expect(rows[0]).toBeEmptyDOMElement();
      expect(rows[1]).toHaveTextContent('ui-circulation.settings.finePolicy.reminderFees.noBlock');
      expect(rows[2]).toBeEmptyDOMElement();
      expect(screen.queryByText('ui-circulation.settings.finePolicy.reminderFees.blockTemplatesLoadError')).not.toBeInTheDocument();
    });

    it('should show one error banner and leave saved templates empty when templates failed to load', () => {
      renderSection(RESOURCE_STATUS.FAILED);

      const rows = screen.getAllByRole('listitem');

      expect(rows[0]).toBeEmptyDOMElement();
      expect(rows[2]).toBeEmptyDOMElement();
      expect(screen.getAllByText('ui-circulation.settings.finePolicy.reminderFees.blockTemplatesLoadError')).toHaveLength(1);
    });
  });

  describe('generateFormatter function', () => {
    const mockNoticeTemplatesById = {
      'template1': { name: 'Template 1' },
      'template2': { name: 'Template 2' },
    };

    const mockblockTemplateId = {
      'template3': { name: 'Template 3' },
      'template4': { name: 'Template 4' },
    };

    const mockItem = {
      rowIndex: 1,
      reminderFee: '10',
      noticeTemplateId: 'template1',
      blockTemplateId: 'template3',
      noticeFormat: 'Email',
      timeUnitId: 'day',
    };

    const formatter = generateFormatter(mockNoticeTemplatesById, mockblockTemplateId, RESOURCE_STATUS.LOADED);

    it('should format sequence correctly', () => {
      expect(formatter.sequence(mockItem)).toEqual(2);
    });

    it('should format reminderFee correctly', () => {
      expect(formatter.reminderFee(mockItem)).toEqual('10.00');
    });

    it('should format reminderFee correctly when not present', () => {
      expect(formatter.reminderFee({ ...mockItem, reminderFee: null })).toEqual('0.00');
    });

    it('should format after with previous reminder message', () => {
      const { container } = render(<>{formatter.after(mockItem)}</>);
      expect(container).toHaveTextContent('ui-circulation.settings.finePolicy.reminderFees.previousReminder');
    });

    it('should format after with overdue reminder message', () => {
      const { container } = render(<>{formatter.after({ ...mockItem, rowIndex: 0 })}</>);
      expect(container).toHaveTextContent('ui-circulation.settings.finePolicy.reminderFees.overdue');
    });

    it('should format noticeTemplateId correctly', () => {
      expect(formatter.noticeTemplateId(mockItem)).toEqual('Template 1');
    });

    it('should format noticeTemplateId correctly when template is not present', () => {
      expect(formatter.noticeTemplateId({ ...mockItem, noticeTemplateId: null })).toEqual('');
    });

    it('should format noticeFormat correctly', () => {
      const { container } = render(<>{formatter.noticeFormat(mockItem)}</>);
      expect(container).toHaveTextContent('ui-circulation.settings.finePolicy.reminderFees.noticeMethods.email');
    });

    it('should format blockTemplateId as the template name', () => {
      expect(formatter.blockTemplateId(mockItem)).toEqual('Template 3');
    });

    it('should format blockTemplateId as "No block" when no template is set', () => {
      const { container } = render(<>{formatter.blockTemplateId({ ...mockItem, blockTemplateId: undefined })}</>);
      expect(container).toHaveTextContent('ui-circulation.settings.finePolicy.reminderFees.noBlock');
    });

    it('should format blockTemplateId as "Unknown block template" when the template no longer exists', () => {
      const { container } = render(<>{formatter.blockTemplateId({ ...mockItem, blockTemplateId: 'deleted' })}</>);
      expect(container).toHaveTextContent('ui-circulation.settings.finePolicy.reminderFees.unknownBlockTemplate');
    });

    it('should format blockTemplateId as empty, not "No block", while templates are not loaded', () => {
      const loadingFormatter = generateFormatter(mockNoticeTemplatesById, {}, RESOURCE_STATUS.LOADING);

      expect(loadingFormatter.blockTemplateId(mockItem)).toEqual('');
    });

    it('should format timeUnitId correctly', () => {
      const { container } = render(<>{formatter.timeUnitId(mockItem)}</>);
      expect(container).toHaveTextContent('ui-circulation.settings.finePolicy.reminderFees.timeUnit.days');
    });
  });
});
