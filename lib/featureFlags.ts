const empreendeXXIFlag = (process.env.NEXT_PUBLIC_SHOW_EMPREENDE_XXI ?? '').trim().toLowerCase();

/**
 * Shows the Empreende XXI logo in the funding bar.
 * Hidden when the flag is unset, empty, "0" or "false"; shown for any other value.
 */
export const showEmpreendeXXI = empreendeXXIFlag !== '' && empreendeXXIFlag !== '0' && empreendeXXIFlag !== 'false';
