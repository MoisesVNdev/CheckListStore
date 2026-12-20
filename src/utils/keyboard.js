/** Enter/"Pronto" do teclado do celular recolhe o teclado (campos que não enviam formulário). */
export function blurOnEnter(e) {
  if (e.key === 'Enter') {
    e.preventDefault();
    e.currentTarget.blur();
  }
}
