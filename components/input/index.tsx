import Group from './Group';
import InternalInput from './Input';
import OTP from './OTP';
import Password from './Password';
import Search from './Search';
import TextArea from './TextArea';

export type {
  /** @deprecated Please use `GetProps<typeof Input.Group>` instead. */
  GroupProps,
} from './Group';
export type { InputProps, InputRef } from './Input';
export type { PasswordProps } from './Password';
export type { SearchProps } from './Search';
export type { TextAreaProps } from './TextArea';

type CompoundedComponent = typeof InternalInput & {
  /** @internal */
  __ANT_INPUT: boolean;
  /** @deprecated Please use `Space.Compact` */
  Group: typeof Group;
  Search: typeof Search;
  TextArea: typeof TextArea;
  Password: typeof Password;
  OTP: typeof OTP;
};

const Input = InternalInput as CompoundedComponent;

Input.__ANT_INPUT = true;
Input.Group = Group;
Input.Search = Object.assign(Search, { __ANT_TEXT_INPUT: true });
Input.TextArea = Object.assign(TextArea, { __ANT_TEXT_INPUT: true });
Input.Password = Object.assign(Password, { __ANT_TEXT_INPUT: true });
Input.OTP = OTP;

export default Input;
